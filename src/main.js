import { getState, subscribe } from './core/store.js'
import { mountRouter } from './core/router.js'
import * as actions from './core/controller.js'
import { initSound } from './core/sound.js'
import './styles/index.css'

initSound({ getState, subscribe })
mountRouter({ getState, subscribe, actions })