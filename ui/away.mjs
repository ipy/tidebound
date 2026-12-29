// Time away, worked out beside the page so that a month at sea does not freeze it.
import {idle} from '../sim/region/idle.mjs'
onmessage=({data:{world,hours,mode}})=>postMessage(idle(world,hours,mode))
