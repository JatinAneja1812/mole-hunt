import { getState, subscribe } from './core/store.js'
import { mountRouter } from './core/router.js'
import * as actions from './core/controller.js'
import './styles/index.css'

mountRouter({ getState, subscribe, actions })