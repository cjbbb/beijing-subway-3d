const ua=navigator.userAgent
export const inWechat=/MicroMessenger/i.test(ua)&&(/Android|iPhone|iPad|iPod|Mobile/i.test(ua)||navigator.maxTouchPoints>1)
const dialog=document.querySelector<HTMLDialogElement>('#wechat')!
const next=dialog.querySelector<HTMLButtonElement>('#wxNext')!
const stay=dialog.querySelector<HTMLButtonElement>('#wxStay')!
const link=dialog.querySelector<HTMLInputElement>('#wxLink')!

function openDialog(){
  if(dialog.open)return
  if(dialog.showModal)dialog.showModal()
  else dialog.setAttribute('open','')
}
export function showGuide(){
  dialog.classList.add('guide')
  dialog.querySelector('h2')!.textContent='点微信右上角的「···」'
  dialog.querySelector('p')!.textContent='选择「在浏览器打开」。如果没有这个选项，可复制链接到手机浏览器粘贴打开。'
  next.textContent='复制链接'
  next.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(location.href)
      next.textContent='已复制链接'
    }catch{
      link.value=location.href
      link.hidden=false
      link.focus()
      link.select()
      next.textContent='长按链接复制'
    }
  }
  openDialog()
}
if(inWechat){
  const browser=document.getElementById("browser")!
  browser.onclick=showGuide
  stay.onclick=()=>dialog.close?dialog.close():dialog.removeAttribute('open')
}
