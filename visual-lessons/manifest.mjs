import {mediaConfig} from './media-config.mjs';
export const lessons=Object.freeze({
  "timss4math|7-7": {
    "objectKey": "visual-lessons/v1/timss4math/7-7.mp3",
    "previewUrl": "https://v3b.fal.media/files/b/0ab646c2/k2R-w9ipslsDXULHQdDkw_output.mp3",
    "ranges": [
      [
        0,
        16.853
      ],
      [
        16.853,
        30.6
      ],
      [
        30.6,
        43.84
      ],
      [
        43.84,
        50.68
      ],
      [
        50.68,
        58.84
      ],
      [
        58.84,
        69.36
      ],
      [
        69.36,
        75.2
      ],
      [
        75.2,
        81.4
      ],
      [
        81.4,
        91.2
      ],
      [
        91.2,
        106.56
      ]
    ],
    "voice": "ElevenLabs v4 / Liam",
    "status": "preview"
  },
  "timss4science|1-1": {
    "objectKey": "visual-lessons/v1/timss4science/1-1.mp3",
    "previewUrl": "https://v3b.fal.media/files/b/0ab646c2/vsd2WcnjJS0tMw_ygw-hV_output.mp3",
    "ranges": [
      [
        0,
        13.8
      ],
      [
        13.8,
        24.48
      ],
      [
        24.48,
        32.773
      ],
      [
        32.773,
        39.307
      ],
      [
        39.307,
        46.907
      ],
      [
        46.907,
        56.587
      ],
      [
        56.587,
        66.827
      ],
      [
        66.827,
        73.48
      ],
      [
        73.48,
        86.72
      ],
      [
        86.72,
        102.24
      ]
    ],
    "voice": "ElevenLabs v4 / Liam",
    "status": "preview"
  }
});
export const lessonKey=(path,skill)=>path+'|'+skill;
export function audioSource(entry,config=mediaConfig){
 if(!entry)return null;
 if(config.baseUrl){
   try{const base=new URL(config.baseUrl);if(base.protocol!=='https:'||base.username||base.password||base.search||base.hash)return null;
     if(!/^visual-lessons\/v\d+\/timss[48](?:math|science)\/\d+-\d+\.mp3$/.test(entry.objectKey))return null;
     return {url:new URL(entry.objectKey,base.href.replace(/\/?$/,'/')).href,temporary:false};
   }catch{return null}
 }
 if(config.allowTemporaryPreview && /^https:\/\/[^/]+\.fal\.media\//.test(entry.previewUrl||''))return {url:entry.previewUrl,temporary:true};
 return null;
}
export function validRanges(entry,count){
 return Array.isArray(entry?.ranges)&&entry.ranges.length===count&&entry.ranges.every((r,i)=>Array.isArray(r)&&r.length===2&&r.every(Number.isFinite)&&r[0]>=0&&r[1]>r[0]&&(i===0?r[0]===0:Math.abs(r[0]-entry.ranges[i-1][1])<0.001));
}
