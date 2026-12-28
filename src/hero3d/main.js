// assets/hero3d.js の入口。fx.js から window.KetoHero3D.create(canvas, 設定) で呼ぶ
import {build} from './scene.js';
window.KetoHero3D={create:(canvas,opts)=>build(canvas,opts)};
