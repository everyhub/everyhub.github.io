// Choose a renderer locally; never request a GPUDevice, persist or transmit adapter identifiers.
export async function chooseStudioRenderer({supportsWebgl, explicitWebgl, gpu, timeoutMs=2000}) {
  if (!supportsWebgl) return {mode:'default',reason:'native'};
  if (explicitWebgl) return {mode:'webgl2',reason:'explicit'};
  if (!gpu || typeof gpu.requestAdapter !== 'function') return {mode:'webgl2',reason:'unavailable'};
  let timer;
  try {
    const adapter = await Promise.race([
      gpu.requestAdapter(),
      new Promise(resolve=>{ timer=setTimeout(()=>resolve(null),timeoutMs); })
    ]);
    if (!adapter) return {mode:'webgl2',reason:'unavailable'};
    const info = adapter.info;
    const fallback = info?.isFallbackAdapter ?? adapter.isFallbackAdapter;
    const software = /swiftshader|llvmpipe|lavapipe|software|\bwarp\b/i.test(
      [info?.vendor,info?.architecture,info?.description].filter(Boolean).join(' '));
    if (fallback === true || software) return {mode:'webgl2',reason:'software'};
    // Old/unknown implementations do not prove a hardware-backed adapter.
    if (fallback !== false) return {mode:'webgl2',reason:'unconfirmed'};
    return {mode:'webgpu',reason:'hardware'};
  } catch {
    return {mode:'webgl2',reason:'unavailable'};
  } finally { clearTimeout(timer); }
}

// These are the exact flags accepted by each pinned upstream web shell.
// EffectCraft's names differ from the common legacy wrapper parameters.
export function studioLaunchParams(app,{korean=false,compatibility=false}={}){
  const params=new URLSearchParams({nosw:''});
  if(app==='effectcraft'){
    params.set('storage','memory');params.set('noworkers','');params.set('nogpuworkers','');
  }else{
    params.set('store','memory');params.set('workers','0');
  }
  if(korean)params.set('lang','ko');
  if(compatibility)params.set('webgl','');
  return params;
}
