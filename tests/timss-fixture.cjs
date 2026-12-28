// Playwright-only replacement for the absent licensed bank. No application flag.
module.exports=async context=>{
  await context.route('**/timss-sim/official.mjs',route=>route.fulfill({
    contentType:'text/javascript',
    body:"export {distribution} from './official.mjs?distribution';export const minutes=g=>g===4?36:45,approvedMinutes=c=>minutes(c.grade);export {createPractice as startSession} from './session.mjs';export const available=()=>['fixture'],allowedSession=s=>!!s;"
  }));
};
