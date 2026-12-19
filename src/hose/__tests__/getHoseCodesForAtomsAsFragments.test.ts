import { Molecule } from 'openchemlib';
import { expect, test } from 'vitest';

import { getHoseCodesForAtomsAsFragments } from '../getHoseCodesForAtomsAsFragments.js';

test('the bonds of an aromatic ring cut by the sphere are marked', () => {
  // CH of furan
  expect(getAromaticBonds('c1ccoc1', 1)).toStrictEqual([true, true]);
  // CH3 of toluene
  expect(getAromaticBonds('Cc1ccccc1', 2)).toStrictEqual([false, true, true]);
});

test('the bonds of a ring that is not aromatic in the molecule are not marked', () => {
  // the fragment of thiophene dioxide loses the oxygens and looks like thiophene
  const aromaticBonds = getAromaticBonds('C1=CS(=O)(=O)C=C1', 2);

  expect(aromaticBonds).toHaveLength(5);
  expect(new Set(aromaticBonds)).toStrictEqual(new Set([false]));
});

function getAromaticBonds(smiles: string, sphereSize: number) {
  const [fragment] = getHoseCodesForAtomsAsFragments(
    Molecule.fromSmiles(smiles),
    {
      rootAtoms: [0],
      tagAtoms: [0],
      minSphereSize: sphereSize,
      maxSphereSize: sphereSize,
    },
  );
  if (!fragment) throw new Error('no fragment');
  const aromaticBonds: boolean[] = [];
  for (let bond = 0; bond < fragment.getAllBonds(); bond++) {
    aromaticBonds.push(fragment.getBondQueryFeaturesObject(bond).aromatic);
  }
  return aromaticBonds;
}
