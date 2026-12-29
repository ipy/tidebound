// Bring an element's children in line with markup while keeping nodes that still match.
// Buttons keep their identity through a press, and fields keep their focus.
const same=(a,b)=>a.nodeType===b.nodeType&&a.nodeName===b.nodeName&&(a.nodeType!==1||a.id===b.id)
function patch(from,to) {
  if(from.nodeType!==1) { if(from.data!==to.data) from.data=to.data; return }
  for(const {name} of [...from.attributes]) if(!to.hasAttribute(name)) from.removeAttribute(name)
  for(const {name,value} of to.attributes) if(from.getAttribute(name)!==value) {
    from.setAttribute(name,value)
    if(name==='value'&&from!==document.activeElement) from.value=value
  }
  children(from,to)
  if(from.nodeName==='SELECT') { const value=[...to.options].find(o=>o.hasAttribute('selected'))?.value; if(value!==undefined&&from.value!==value) from.value=value }
}
function children(parent,next) {
  const wanted=[...next.childNodes]
  let at=parent.firstChild
  for(const node of wanted) {
    let match=at
    if(match&&!same(match,node)) {
      match=null
      // An element with an ID may have moved past removed siblings.
      if(node.id) for(let o=at;o;o=o.nextSibling) if(same(o,node)) { match=o; break }
    }
    if(!match) { parent.insertBefore(node,at); continue }
    while(at!==match) { const gone=at; at=at.nextSibling; gone.remove() }
    at=match.nextSibling
    patch(match,node)
  }
  while(at) { const gone=at; at=at.nextSibling; gone.remove() }
}
export function morph(el,html) {
  const box=document.createElement(el.nodeName)
  box.innerHTML=html
  children(el,box)
}
