import {pilots} from './pilot-data.mjs';
import {silentLessons} from './silent-data.mjs';
import {batchMath} from './batch-math.mjs';
import {batchScience} from './batch-science.mjs';
import {scienceLessons} from './science-data.mjs';
// The legacy audio manifest is deliberately not used by the visual-only player.
export const published=Object.freeze({...pilots,...silentLessons,...scienceLessons,...batchMath,...batchScience});
export const visualKey=(path,skill)=>path+'|'+skill;
export const hasVisualLesson=(path,skill)=>Object.hasOwn(published,visualKey(path,skill));
