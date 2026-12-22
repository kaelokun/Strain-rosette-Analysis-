# 2D Stress and Strain Rosette Analyser

EMT 5203 Experimental Stress Analysis, practical exercise. A static web application (HTML, CSS, JavaScript, SVG) in a single file, with no dependencies or build step.

**Live application:** https://kaelokun.github.io/Strain-rosette-Analysis-/

## Features
- Plane stress transformation: principal stresses and directions, maximum in-plane and absolute shear, stresses on any plane
- Interactive Mohr's circle (click or drag) linked to a rotating stress element
- Rectangular (0/45/90) and delta (0/60/120) rosettes: strain components, principal strains, plane-stress principal stresses, strain Mohr's circle, gauge layout
- Built-in validation table

## Run
Open the live link, or download `index.html` and open it in a browser. The Validation tab compares the results with the hand calculations.

## Sign conventions and units
- Tension/extension positive. Positive τxy acts in +y on the +x face.
- Angles are CCW from +x, in degrees; θ is the direction of the plane normal n. t is 90° CCW from n.
- Principal directions are reported in (−90°, 90°].
- Mohr's circle plots shear **positive downward** with X = (σn, τnt), so rotations have the same sense as on the element (θ → 2θ).
- Stress MPa, strain µε, E in GPa, γ is engineering shear strain.

## Equations

Transformation:

    σn  = (σx+σy)/2 + (σx−σy)/2·cos2θ + τxy·sin2θ
    τnt = −(σx−σy)/2·sin2θ + τxy·cos2θ

Principal values:

    σ1,2 = (σx+σy)/2 ± R,   R = √[((σx−σy)/2)² + τxy²]
    θp1 = ½·atan2(2τxy, σx−σy),   θs = θp1 − 45°,   τmax = R
    τabs = max(|σ1−σ2|, |σ1|, |σ2|)/2      (σ3 = 0)

Rosettes, from ε(θ) = εx cos²θ + εy sin²θ + γxy sinθ cosθ:

    Rectangular: εx = εa, εy = εc, γxy = 2εb − εa − εc
    Delta:       εx = εa, εy = (2εb+2εc−εa)/3, γxy = 2(εb−εc)/√3

Principal strains use the transformation above with γxy/2 in place of τxy.

Plane-stress Hooke's law:

    σx = E(εx+νεy)/(1−ν²),  σy = E(εy+νεx)/(1−ν²),  τxy = Gγxy,  G = E/(2(1+ν))
    σ1,2 = E(ε1,2 + νε2,1)/(1−ν²),  ε3 = −ν(εx+εy)/(1−ν)

## Assumptions
Small strains; homogeneous, isotropic, linear-elastic material; plane stress at a free surface; uniform strain over the rosette; ideal gauges (no transverse sensitivity, temperature or misalignment corrections).

## Validation
Two stress cases and one case per rosette type. See [docs/VALIDATION.md](docs/VALIDATION.md).

## Files
    index.html           page layout, styling, calculations, SVG drawings and validation cases
    README.md            equations, assumptions and sign conventions
    docs/VALIDATION.md   hand calculations

Inside `index.html` the code is in separate script blocks: calculations (`Mechanics`), validation cases, then the interface.

## AI assistance
Developed with AI assistance, as the exercise permits.
