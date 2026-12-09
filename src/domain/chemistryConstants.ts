/**
 * IUPAC 2021 conventional atomic/molar masses (g/mol), CODATA 298.15 K
 * reference data, NIST Shomate polynomials, and JANAF C(graphite) Gibbs data.
 */

export const M_C = 12.011;
export const M_H = 1.008;
export const M_O = 15.999;

export const M_CO2 = M_C + 2 * M_O; // 44.009 g/mol
export const M_H2 = 2 * M_H; // 2.016 g/mol
export const M_H2O = 2 * M_H + M_O; // 18.015 g/mol
export const M_CO = M_C + M_O; // 28.010 g/mol
export const M_CH4 = M_C + 4 * M_H; // 16.043 g/mol

/** Exact stoichiometric mass ratios per 1 kg CO₂ converted via CO₂ + 2 H₂ -> C(s) + 2 H₂O */
export const H2_PER_CO2_MASS = (2 * M_H2) / M_CO2;
export const C_PER_CO2_MASS = M_C / M_CO2;
export const H2O_PER_CO2_MASS = (2 * M_H2O) / M_CO2;

export const R_GAS_KJ_MOL_K = 8.314462618e-3;
export const KELVIN_OFFSET = 273.15;
export const T_REF_K = 298.15;

export const CARBON_TRUE_DENSITY_KG_M3 = 2100;
export const WATER_DENSITY_KG_M3 = 1000;
export const OPERATING_HOURS_PER_YEAR = 8000;

export interface CodataRef {
  readonly dHf298: number; // kJ/mol
  readonly S298: number; // J/(mol*K)
}

export const CODATA_298 = {
  CO2: { dHf298: -393.51, S298: 213.785 },
  H2: { dHf298: 0.0, S298: 130.68 },
  CO: { dHf298: -110.53, S298: 197.66 },
  H2O_g: { dHf298: -241.826, S298: 188.835 },
  H2O_l: { dHf298: -285.83, S298: 69.95 },
  CH4: { dHf298: -74.87, S298: 186.25 },
  C: { dHf298: 0.0, S298: 5.74 },
} as const satisfies Record<string, CodataRef>;

export interface ShomateSegment {
  readonly tMin: number;
  readonly tMax: number;
  readonly A: number;
  readonly B: number;
  readonly C: number;
  readonly D: number;
  readonly E: number;
  readonly F: number;
  readonly G: number;
  readonly H: number;
}

export type GasShomateSpecies = 'CO2' | 'H2' | 'CO' | 'CH4' | 'H2O_g' | 'H2O_l';

export const SHOMATE_SPECIES: Record<GasShomateSpecies, readonly ShomateSegment[]> = {
  CO2: [
    {
      tMin: 298,
      tMax: 1200,
      A: 24.99735,
      B: 55.18696,
      C: -33.69137,
      D: 7.948387,
      E: -0.136638,
      F: -403.6075,
      G: 228.2431,
      H: -393.5224,
    },
  ],
  H2: [
    {
      tMin: 298,
      tMax: 1000,
      A: 33.066178,
      B: -11.363417,
      C: 11.432816,
      D: -2.772874,
      E: -0.158558,
      F: -9.980797,
      G: 172.707974,
      H: 0.0,
    },
    {
      tMin: 1000,
      tMax: 2500,
      A: 18.563083,
      B: 12.257357,
      C: -2.859786,
      D: 0.268238,
      E: 1.97799,
      F: -1.147438,
      G: 156.288133,
      H: 0.0,
    },
  ],
  CO: [
    {
      tMin: 298,
      tMax: 1300,
      A: 25.56759,
      B: 6.09613,
      C: 4.054656,
      D: -2.671301,
      E: 0.131021,
      F: -118.0089,
      G: 227.3665,
      H: -110.5271,
    },
  ],
  CH4: [
    {
      tMin: 298,
      tMax: 1300,
      A: -0.703029,
      B: 108.4773,
      C: -42.52157,
      D: 5.862788,
      E: 0.678565,
      F: -76.84376,
      G: 158.7163,
      H: -74.8731,
    },
  ],
  H2O_g: [
    {
      tMin: 500,
      tMax: 1700,
      A: 30.092,
      B: 6.832514,
      C: 6.793435,
      D: -2.53448,
      E: 0.082139,
      F: -250.881,
      G: 223.3967,
      H: -241.8264,
    },
  ],
  H2O_l: [
    {
      tMin: 298,
      tMax: 500,
      A: -203.606,
      B: 1523.29,
      C: -3196.413,
      D: 2474.455,
      E: 3.855326,
      F: -256.5478,
      G: -488.7163,
      H: -285.8304,
    },
  ],
};

export const JANAF_GRAPHITE_T_K: readonly number[] = [
  298.15, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300,
];

export const JANAF_GRAPHITE_G_KJMOL: readonly number[] = [
  -1.712, -1.722, -2.449, -3.473, -4.789, -6.386, -8.248, -10.358, -12.7, -15.257, -18.016,
  -20.965,
];
