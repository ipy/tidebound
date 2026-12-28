// What a rise in name offers: coin at once, or a letter that pays more toward one thing. Contract: docs/pacing.md#letters
import {RANKS,OFFICE} from './data.mjs'
import {need} from './core.mjs'

export const LETTERS=[null,{on:'ship',worth:180},{on:'work',worth:400},{on:'mate',worth:600},{on:'seat',worth:800},{on:'leave',worth:2400},{on:'ship',worth:4500},{on:'work',worth:9000}]
// What the captain still pays, once a letter has done its part.
export const owed=(w,on,price)=>price-Math.min(price,w.letters[on]??0)
// A council opens its door sooner to a captain with a letter.
export const seatStanding=w=>w.letters.seat?15:OFFICE.standing
export function charge(w,on,price) {
  const due=owed(w,on,price),left=(w.letters[on]??0)-(price-due)
  need(w.companies.you.cash>=due,'cash')
  w.companies.you.cash-=due
  if(left>0) w.letters[on]=left; else delete w.letters[on]
  return due
}
export function rise(w,choice) {
  const rank=w.rises[0]
  need(rank&&['coin','letter'].includes(choice),'input')
  w.rises.shift()
  if(choice==='coin') w.companies.you.cash+=RANKS[rank].gift
  else { const {on,worth}=LETTERS[rank]; w.letters[on]=(w.letters[on]??0)+worth }
}
