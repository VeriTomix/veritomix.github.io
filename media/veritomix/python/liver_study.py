"""One 4 mm axial plane rasterised from the VeriTomiX abdominal model.
Segmentation performed with TotalSegmentator. ColonVessels 2026,
Hrubovcak et al., https://doi.org/10.5281/zenodo.17407158
CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ . Assigned concentrations and attenuation.
"""
import base64
import zlib
import numpy as np
from dataclasses import replace
from scipy.ndimage import distance_transform_edt
from cassoulet.simulator import quick2d as q

def abdomen(activity_pct=50, seconds=90, diameter_mm=14, seed=7, tof=True):
    """Simulate static F-18 PET and reconstruct a paired non-TOF image."""
    if not (10 <= activity_pct <= 100 and 15 <= seconds <= 600 and 8 <= diameter_mm <= 24):
        raise ValueError("Use 10–100% activity, 15–600 s and 8–24 mm diameter")
    labels = anatomy()
    x, y = np.indices(labels.shape)
    radius = np.hypot(x - 25, y - 40) * 4
    labels[radius <= diameter_mm / 2] = 9
    # Air, soft tissue, fat, muscle, bone, bowel, spleen, liver, vessels, lesion.
    activity = np.array([0, 1.7, .65, 1.4, 1.1, 3.2, 4.3, 5, 2.8, 12])[labels]
    mu = np.array([0, .096, .087, .096, .125, .096, .096, .096, .096, .096])[labels]
    fraction = activity_pct / 100
    scanner = "ToF-25cm-LYSO-G2"
    try:
        from cassoulet.catalog import pet_id
    except ModuleNotFoundError:
        pass  # The browser archive uses public names directly.
    else:
        scanner = pet_id(scanner)
    protocol = q.Protocol(scanner=scanner, duration_s=seconds,
                          angles=60, iterations=2, subsets=6, seed=seed,
                          tof=tof, fidelity=3, postfilter_mm=4)
    run = q.simulate_and_reconstruct(activity * fraction, mu, labels, 4, 4, protocol)
    stored = run["stored"]
    if tof:
        # Keep identical events. Marginalise the timing dimension of both
        # prompts and expected background before non-TOF reconstruction.
        flat = dict(stored)
        flat.pop("timing")
        for key in ("prompts", "additive"):
            flat[key] = stored[key].sum(axis=-1, dtype=np.float64)
        without, _ = q.reconstruct_stored(flat, 4, replace(protocol, tof=False))
    else:
        without = run["recon"]
    liver = distance_transform_edt(run["labels"] == 7) >= 3
    lesion = run["labels"] == 9
    def measure(image):
        scaled = image / fraction
        bg = scaled[liver]
        return dict(image=scaled, counts=int(stored["prompts"].sum(dtype=float)),
                    cv=100 * bg.std() / bg.mean(),
                    cnr=(scaled[lesion].mean() - bg.mean()) / bg.std())
    return measure(without), measure(run["recon"])

def anatomy():
    """Decode the derived organ labels for a single plane, without any CT pixels."""
    data = zlib.decompress(base64.b64decode(LABELS))
    return np.frombuffer(data, np.uint8).reshape(104, 104).copy()


LABELS = (
    "eJzt2tuCozAIANAhtbX//8VrYkggQMDYzssOL3XbWU+JmJv9+fmPA1INyPFtpMfHMVCQhv0GUtP6hDI0"
    "1BkflkAKND4kKXlsm8mtQkMuWw1C0n8tS2OTNWU/o77H8lpoPPW67CKGBrwKkWQyVQ4kIrGLEGuz88BW"
    "KHWt7iiTQkyTLkEim0mb3YBEOhEFoXh5rzIXIVEDYSZDWxgCn7EvV+mXQtCYzoVsEMr/2XVo33md2fdg"
    "QqSrhwUlfInSXWfPjgvdTmePVfdKOm/NgZADFxhZ5H5CsOCM6fSE7OLGkR5SrKbh/ZYMGSPmzQbVMSAc"
    "V/O5FKWNepOeuzmT4SB/Xs9mfI9ygsfDHlyBMfrJoE8ZdOY8wyM7VsMxp7WC3iq2gk5OyHHMa9OSMVos"
    "DY4Ogc8km6E9cMRJZqm1ZlXuTdKToPMwHLx7JreOns+4fKiMdYHw8vgOM+TyaNsijn2HHg5Np/UvgumO"
    "BgWczhw9zht06RhSbzuJMAWS6WAVHHWw7KTBkQphHknvEQLOXtsNTqcXjsbMncScs8ukTjkXSYddIqCM"
    "NdZpToLnEf2NuhYCTAdonB9RZ3afEgdOJkPne9jJQlfyC1u6eulI5zh4dqe1jDjeNg2KOuWgOsrKq1+Y"
    "jQWpat9p8RQQYwpEjY10BivOU3wCWAxAnbLUb+noMx4yLAhI3vhY3G+gTNkxmaejO7ISXGfrE5mJI1tP"
    "hyZODpuh/Y6kzhcGocMgfFlzOMcckkOtN3hg3xBx9IsiWq4cDMy83CKO8laJ3mxAb5+ZQxh5Vs3G5DC8"
    "21RzxrOqPQOREhvkrAukOAOEjl0s7ihnOBJCRt9u5o7fcLaDnZA6CQnl05ZzYDYcqUPD8WYhNB/qyA7n"
    "2U6pzqp8h2y+Kt+UfInp4wYynnrOtPMhC8tfcOzbqM96TWd++mBCpIfznUBC1p8Qx2DCDde3GKaOu/Hi"
    "tl9W7ISuOG5CtoOr4NmOlZdIP5k6Pp1M2Q0xdw+GSnBj6ngbcOFK4M6rBfRiDO1cKnVrTOTyHxOnzYfn"
    "O7Fkmq47CvSiEUtH7sf7zhKjPJVxHJBOModSmRBYCQ0KZ15t/egxE0hxXq9lZtb7DAzcYtj+sjENUJNp"
    "jP+4BKE2JbEHG5HMdeaHzX3KtNlL5VDqI5mLj59xSYZLNIeBzlx9+NwhMXyOSrrBzCSOJLjH/NTOoa85"
    "hqQS+/gGI1ISFcG/wo0fVcBwvrJwYzn2rvPmr0TGb67FvWR4ToZVP7qtMIlb/c2PKEWaLEw/hlRKRb7z"
    "ey7SWvAtg3lfF/7iL9bjH8ANUxQ="
)

def compare(activity_pct=50, seconds=90, diameter_mm=14, seed=7):
    """Report one reference and a paired timing comparison on a common scale."""
    _, ref = abdomen(100, 180, diameter_mm, seed)
    off, on = abdomen(activity_pct, seconds, diameter_mm, seed)
    names = ["Reference · TOF on", "Trial · TOF off", "Trial · TOF on"]
    rows = (ref, off, on)
    captions = []
    for index, (name, row) in enumerate(zip(names, rows)):
        settings = "100% · 180 s" if index == 0 else f"{activity_pct}% · {seconds} s"
        captions.append(f"{name} · {settings} | {row['counts']:,} prompts | Liver CV {row['cv']:.1f}% | CNR {row['cnr']:.2f}")
    # Identical display limits, after scaling back to reference activity.
    class Plane(np.ndarray):
        window = (0, 12)
    return [row["image"].view(Plane) for row in rows], captions
