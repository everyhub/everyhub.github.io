// No model, network, storage, background tasks or open-ended evaluation.
export const automaticApps = Object.freeze(['vectorcraft','filmcraft','lightcraft','effectcraft']);
export const maxInput=240, maxSteps=4;
export function validAction(app, action) {
  if (!action || typeof action!=='object' || Array.isArray(action) || Object.keys(action).length!==2 || !Object.hasOwn(action,'id') || !Object.hasOwn(action,'args')) return false;
  const {id,args}=action;
  if (!args || typeof args!=='object' || Array.isArray(args)) return false;
  const exact=(...keys)=>Object.keys(args).length===keys.length&&keys.every(k=>Object.hasOwn(args,k));
  const num=(k,min,max)=>typeof args[k]==='number'&&Number.isFinite(args[k])&&args[k]>=min&&args[k]<=max;
  const int=(k,min,max)=>num(k,min,max)&&Number.isInteger(args[k]);
  if(!['vectorcraft','filmcraft','lightcraft','effectcraft'].includes(app))return false;
  if(id==='undo'||id==='redo')return exact();
  if(app==='vectorcraft'){
    if(id==='rectangle')return exact('width','height')&&int('width',1,2048)&&int('height',1,2048);
    if(id==='move')return exact('dx','dy')&&num('dx',-1000,1000)&&num('dy',-1000,1000)&&(args.dx!==0||args.dy!==0);
    if(id==='rotate')return exact('angle')&&num('angle',-360,360)&&args.angle!==0;
    if(id==='scale')return exact('percent')&&num('percent',10,300);
  }
  if(app==='lightcraft'&&id==='exposure')return exact('value')&&num('value',-3,3);
  if(app==='filmcraft'&&id==='speed')return exact('percent')&&num('percent',50,200);
  if(app==='effectcraft'&&id==='flip')return exact();
  if(app==='effectcraft'&&id==='solid')return exact('width','height','color')&&int('width',1,1920)&&int('height',1,1080)&&typeof args.color==='string'&&/^#[0-9a-f]{6}$/i.test(args.color);
  return false;
}
const guides={
  photocraft:{duplicate:['레이어 복제','레이어를 선택한 뒤 Ctrl+J를 누르세요.'],undo:['실행 취소','Ctrl+Z로 직전 작업을 취소하세요.'],redo:['다시 실행','Ctrl+Shift+Z로 다시 실행하세요.'],save:['PSD 저장','Ctrl+S 또는 파일 메뉴에서 PSD로 저장하세요.'],resize:['사진 크기 변경','이미지 크기 메뉴에서 원하는 너비와 높이를 입력하세요.']},
  pdfcraft:{rotate:['선택 페이지 시계 방향 90도 회전','페이지를 선택한 뒤 Ctrl+K 명령 검색에서 Rotate pages clockwise를 실행하세요.'],undo:['실행 취소','Ctrl+Z로 직전 작업을 취소하세요.'],redo:['다시 실행','Ctrl+Shift+Z로 다시 실행하세요.'],save:['PDF 저장','Ctrl+S로 편집한 PDF를 내려받으세요.']},
  designcraft:{create:['새 문서','Ctrl+N을 누르고 문서 크기와 방향을 설정한 뒤 만들기를 선택하세요.'],rectangle:['사각형 만들기','사각형 도구를 선택해 페이지에서 드래그하세요.'],undo:['실행 취소','Ctrl+Z로 직전 작업을 취소하세요.'],redo:['다시 실행','Ctrl+Shift+Z로 다시 실행하세요.'],save:['문서 저장','Ctrl+S로 프로젝트 파일을 내려받으세요.']}
};
const result=(id,args={})=>({id,args});
function normalize(text){return text.normalize('NFKC').trim().toLowerCase().replace(/[.!?]+$/u,'').replace(/만들어\s*줘(?:요)?$/u,'만들어').replace(/\s*(?:해\s*줘(?:요)?|해주세요|해\s*주세요|해라|하기)$/u,'').trim();}
function recognize(app,text){
  const t=normalize(text);let m;
  if(Object.hasOwn(guides,app)){
    for(const [id,[label,instruction]] of Object.entries(guides[app]))if(normalize(label)===t)return {manual:true,label,instruction};
    return null;
  }
  if(/^(?:실행\s*취소|되돌리기|undo)$/u.test(t))return result('undo');
  if(/^(?:다시\s*실행|redo)$/u.test(t))return result('redo');
  if(app==='vectorcraft'){
    if((m=t.match(/^사각형\s*(\d{1,4})\s*[x×*]\s*(\d{1,4})(?:\s*(?:px|픽셀))?(?:\s*(?:만들기|만들어))?$/u)))return result('rectangle',{width:+m[1],height:+m[2]});
    if((m=t.match(/^선택(?:한)?\s*(?:도형|객체)(?:을|를)?\s*(오른쪽|왼쪽|위|아래)(?:으로|로)?\s*(\d{1,4})(?:\s*(?:px|픽셀))?\s*(?:이동|옮겨)$/u))){const n=+m[2];return result('move',{dx:m[1]==='오른쪽'?n:m[1]==='왼쪽'?-n:0,dy:m[1]==='아래'?n:m[1]==='위'?-n:0});}
    if((m=t.match(/^선택(?:한)?\s*(?:도형|객체)(?:을|를)?\s*(시계|반시계)\s*(?:방향)?\s*(\d{1,3})\s*도\s*회전$/u)))return result('rotate',{angle:+m[2]*(m[1]==='시계'?-1:1)});
    if((m=t.match(/^선택(?:한)?\s*(?:도형|객체)(?:을|를)?\s*(\d{1,3})\s*%\s*(?:로\s*)?(?:크기\s*변경|확대|축소)$/u)))return result('scale',{percent:+m[1]});
  }
  if(app==='lightcraft'&&(m=t.match(/^노출(?:을)?\s*([+-]?\d(?:\.\d{1,2})?)(?:\s*ev)?(?:\s*(?:으로|로)?\s*(?:설정|변경))?$/u)))return result('exposure',{value:+m[1]});
  if(app==='filmcraft'&&(m=t.match(/^선택(?:한)?\s*클립(?:의)?\s*(?:속도|배속)(?:를)?\s*(\d{1,3})\s*%(?:\s*(?:로|으로)?\s*(?:설정|변경))?$/u)))return result('speed',{percent:+m[1]});
  if(app==='effectcraft'&&/^선택(?:한)?\s*레이어(?:를)?\s*좌우\s*반전$/u.test(t))return result('flip');
  if(app==='effectcraft'&&(m=t.match(/^단색\s*레이어\s*(\d{1,4})\s*[x×*]\s*(\d{1,4})\s*(#[0-9a-f]{6})(?:\s*만들기)?$/u)))return result('solid',{width:+m[1],height:+m[2],color:m[3]});
  return null;
}
export function parsePlan(app,input){
  if(typeof input!=='string'||input.length>maxInput||!input.trim())return {ok:false,error:'명령을 1~240자로 입력하세요.'};
  const parts=input.normalize('NFKC').split(/\s*(?:[;\n]|\bthen\b|그리고|그다음|그 다음)\s*/iu);
  if(parts.length>maxSteps||parts.some(p=>!p.trim()))return {ok:false,error:'한 번에 최대 4개 작업을 세미콜론 또는 줄바꿈으로 구분하세요.'};
  const steps=[];
  for(const part of parts){const item=recognize(app,part);
    if(!item||(!item.manual&&!validAction(app,item)))return {ok:false,error:'지원하지 않는 표현 또는 허용 범위를 벗어난 수치입니다. 아래 예시를 사용하세요.'};
    steps.push(item);
  }
  if(steps.some(s=>s.manual))return steps.every(s=>s.manual)?{ok:true,manual:true,steps}:{ok:false,error:'직접 작업 안내와 자동 실행을 섞을 수 없습니다.'};
  return {ok:true,manual:false,steps};
}
export function describeAction(step){
  const a=step.args??{};
  switch(step.id){
    case 'undo':return '직전 작업 실행 취소';
    case 'redo':return '다시 실행';
    case 'rectangle':return '사각형 '+a.width+' × '+a.height+' 생성 (20, 20)';
    case 'move':return '선택 객체 이동: '+a.dx+', '+a.dy+' (문서 단위)';
    case 'rotate':return '선택 객체 '+Math.abs(a.angle)+'° '+(a.angle<0?'시계':'반시계')+' 방향 회전';
    case 'scale':return '선택 객체 크기를 '+a.percent+'%로 변경';
    case 'exposure':return '선택 사진의 노출을 '+a.value+' EV로 설정';
    case 'speed':return '선택 클립의 속도를 '+a.percent+'%로 설정 (정방향 · 리플 변경 없음)';
    case 'flip':return '선택 레이어 좌우 반전';
    case 'solid':return '단색 레이어 '+a.width+' × '+a.height+' · '+a.color+' 생성';
    default:return step.label??'지원하지 않는 작업';
  }
}
export function suggestions(app,state={}){
  if(Object.hasOwn(guides,app))return Object.values(guides[app]).map(([label])=>label);
  if(!automaticApps.includes(app))return [];
  const selected=state.selected>0;
  const specific=app==='vectorcraft'?['사각형 80x45',...(selected?['선택한 도형 오른쪽으로 20 이동','선택한 도형 시계 방향 90도 회전','선택한 도형 150% 크기 변경']:[])]:app==='lightcraft'?(state.ready?['노출 0.7','노출 -0.5']:[]):app==='filmcraft'?(selected?['선택한 클립 속도 150% 설정','선택한 클립 속도 100% 설정']:[]):state.ready?['단색 레이어 120x80 #3366cc',...(selected?['선택한 레이어 좌우 반전']:[])]:[];
  return [...specific,'실행 취소','다시 실행'];
}
