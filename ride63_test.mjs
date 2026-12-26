import {readFileSync} from 'node:fs'
import {exercise63} from './run63.mjs'
const html=readFileSync(new URL('./play/The_Other_Side_of_the_Glass.html',import.meta.url),'utf8')
console.log(exercise63(html))
