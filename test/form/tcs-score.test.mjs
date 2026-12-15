// AEM Forms block, the Score rules (blocks/form/tcs-score.js): node --test (npm test)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { scoreText, unitRange } from '../../blocks/form/tcs-score.js';

describe('score', () => {
  it('checks a CGPA from 0 to 10 and a percentage from 0 to 100', () => {
    assert.deepEqual(unitRange('CGPA'), { min: 0, max: 10, message: 'Enter a CGPA from 0 to 10.' });
    assert.deepEqual(unitRange(' percentage '), { min: 0, max: 100, message: 'Enter a percentage from 0 to 100.' });
    assert.equal(unitRange('Grade'), null);
  });

  it('shows a score with its unit as a saved entry does', () => {
    assert.equal(scoreText(93.1, 'Percentage'), '93.1%');
    assert.equal(scoreText('9.2', 'CGPA'), '9.2 CGPA');
    assert.equal(scoreText('', 'CGPA'), '');
  });
});
