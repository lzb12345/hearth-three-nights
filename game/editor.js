/* The room owns its furnishings. This inspector only holds the current gesture. */
(() => {
  'use strict';
  function create(adapter) {
    const byId = id => document.getElementById(id);
    const {scene} = adapter;
    const desk = byId('edit-desk'), picker = byId('edit-picker'), palette = byId('edit-palette');
    const turn = byId('edit-turn'), supply = byId('edit-supply'), status = byId('edit-status');
    const exitButton = byId('edit-end');
    const undoButton=byId('edit-undo'),redoButton=byId('edit-redo');
    const genericHint = '点选家具后拖动，松手保存。';
    const sceneLabel = scene.getAttribute('aria-label');
    let active = false, selected = null, hover = null, drag = null, frame = 0, pendingPoint = null;
    let rows = [];

    function message(text, invalid = false) {
      if (text !== status.textContent) status.textContent = text;
      status.dataset.tone = invalid ? 'error' : 'normal';
    }
    function peek(id) { return rows.find(entry => entry.id === id); }
    function nativePoint(event) {
      const rect = scene.getBoundingClientRect();
      return {x:Math.round((event.clientX - rect.left) * scene.width / rect.width),
        y:Math.round((event.clientY - rect.top) * scene.height / rect.height)};
    }
    function hitAt(x,y) {
      if (adapter.hit) return adapter.hit(x,y);
      for (let i = rows.length-1; i >= 0; i--) {
        const box = rows[i].bounds;
        if (box && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) return rows[i].id;
      }
      return null;
    }
    function positionDescription(item) {
      return item ? item.label + ' · ' + (item.rotation || 0) + '°' : '';
    }
    function refreshInspector() {
      const item = peek(selected);
      const history=adapter.history?.()||{};
      undoButton.disabled=!history.undo;redoButton.disabled=!history.redo;
      picker.value = selected ?? '';
      turn.disabled = !item;
      palette.replaceChildren();
      palette.hidden = !item?.colors?.length;
      for (const colour of item?.colors || []) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'edit-chip';
        button.dataset.color = colour.value ?? '';
        button.title = colour.label;
        button.setAttribute('aria-label', colour.label);
        button.setAttribute('aria-pressed', String((item.color ?? '') === (colour.value ?? '')));
        const sample = document.createElement('i');
        sample.style.setProperty('--chip', colour.swatch || colour.value || '#d2b490');
        button.append(sample);
        button.addEventListener('click', () => {
          apply({color:colour.value}, '已换成' + colour.label);
          palette.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
        });
        palette.append(button);
      }
    }
    function refreshList() {
      rows = adapter.list();
      if (!peek(selected)) selected = null;
      picker.replaceChildren(new Option(rows.length ? '点选房间里的家具' : '这里没有独立家具', ''));
      for (const row of rows) picker.add(new Option(row.label,row.id));
      picker.disabled = !rows.length;
      refreshInspector();
    }
    function select(id) {
      selected = id && peek(id) ? id : null;
      refreshInspector();
      message(selected ? '拖动改位置，方向键微调。' : genericHint);
      adapter.invalidate();
    }
    function apply(patch, action, checked = null) {
      const id = selected;
      if (!id || drag) return;
      const valid = checked || adapter.validate(id,patch);
      if (!valid.ok) {
        message((valid.message || '这里要留出通道。') + (checked ? ' 已回原位。' : ''), true);
        adapter.invalidate(); return;
      }
      const result = adapter.commit(id,patch);
      if (!result.ok) {
        message(result.message || '这里放不下。家具已回到上一个位置。', true);
        adapter.invalidate(); return;
      }
      rows = adapter.list();
      refreshInspector();
      message(result.message || positionDescription(peek(id)) + '　' + action + ' · 已保存');
      adapter.invalidate();
    }
    function rotate() {
      const item = peek(selected);
      if (item) apply({rotation:((item.rotation || 0) + 90) % 360}, '已旋转');
    }
    function changeHistory(direction) {
      if(drag){cancelDrag();return;}
      if(!adapter.history?.()[direction])return;
      const result=adapter[direction]();
      refreshList();message(result.message || (direction==='undo'?'已撤销并保存。':'已重做并保存。'),!result.ok);
      if(document.activeElement?.disabled)scene.focus({preventScroll:true});
      adapter.invalidate();
    }
    function enter(id = null) {
      if (active) {if(peek(id))select(id);return;}
      active = true;
      adapter.onEnter();
      desk.hidden = false;
      selected = null; hover = null;
      refreshList();
      message(rows.length ? genericHint : '这间屋子还没有可移动的家具。可以从布置匣添一件摆设。');
      if (peek(id)) select(id);
      scene.setAttribute('aria-label','布置当前房间，直接点选并拖动家具。也可从家具列表选择，用方向键微调，用 R 旋转。');
      scene.focus({preventScroll:true}); adapter.invalidate();
    }
    function clearDrag() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; pendingPoint = null;
      if (!drag) return;
      const previous = drag; drag = null;
      if (previous.moved) adapter.preview(previous.id,null);
      if (scene.hasPointerCapture(previous.pointer)) scene.releasePointerCapture(previous.pointer);
      delete scene.dataset.dragging;
      adapter.invalidate();
    }
    function cancelDrag() {
      if (!drag) return;
      clearDrag(); message('已取消这次拖动。');
    }
    function exit() {
      if (!active) return;
      clearDrag(); active = false; selected = hover = null; rows = [];
      delete scene.dataset.editHover;
      desk.hidden = true; scene.setAttribute('aria-label',sceneLabel);
      adapter.onLeave();
    }
    function track(point) {
      if (!drag) return;
      const dx = point.x - drag.start.x, dy = point.y - drag.start.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 2) return;
      const pointToTest={x:drag.item.x + dx,y:drag.item.y + dy};
      const patch = adapter.snap?.(drag.id,pointToTest)||pointToTest;
      if (drag.patch?.x === patch.x && drag.patch?.y === patch.y) return;
      drag.moved = true; drag.patch = patch;
      scene.dataset.dragging = '';
      drag.result = adapter.validate(drag.id,patch);
      adapter.preview(drag.id,patch);
      message(drag.result.ok ? '松手摆在这里。' : drag.result.message || '此处会挡住通行，松手可回原位。', !drag.result.ok);
      adapter.invalidate();
    }
    function pointerDown(event) {
      if (!active || !event.isPrimary || event.button !== 0 || drag) return;
      const p = nativePoint(event), id = hitAt(p.x,p.y);
      scene.focus({preventScroll:true}); event.preventDefault();
      select(id);
      const item = peek(selected);
      if (!item) return;
      drag = {pointer:event.pointerId,id:item.id,item:{...item},start:p,moved:false,patch:null,result:null};
      scene.setPointerCapture(event.pointerId);
    }
    function pointerMove(event) {
      if (!active || !event.isPrimary) return;
      const p = nativePoint(event);
      if (!drag) {
        if (event.pointerType === 'touch') return;
        const id = hitAt(p.x,p.y);
        if (hover !== id) { hover = id; scene.toggleAttribute('data-edit-hover',!!id); adapter.invalidate(); }
        return;
      }
      if (drag.pointer !== event.pointerId) return;
      event.preventDefault();
      pendingPoint = p;
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        if (pendingPoint) track(pendingPoint);
        pendingPoint = null;
      });
    }
    function pointerUp(event) {
      if (!drag || drag.pointer !== event.pointerId) return;
      track(nativePoint(event));
      const {moved,patch,result,item} = drag;
      clearDrag();
      if (moved && (patch.x !== item.x || patch.y !== item.y)) apply(patch,'已摆好',result);
      else message('拖动改位置，方向键微调。');
    }
    function onKey(event) {
      if (!active || event.isComposing || event.altKey) return;
      const {code} = event;
      if(event.ctrlKey || event.metaKey){
        if(code==='KeyZ'||code==='KeyY'){
          event.preventDefault();if(!event.repeat)changeHistory(code==='KeyY'||event.shiftKey?'redo':'undo');
        }
        return;
      }
      if (code === 'Escape' || code === 'KeyB') {
        event.preventDefault();
        if (!event.repeat) { if (drag && code==='Escape') cancelDrag(); else exit(); }
        return;
      }
      if (drag) return;
      const item = peek(selected);
      if (code === 'KeyR' && item) {
        event.preventDefault(); if (!event.repeat) rotate(); return;
      }
      if(event.target===picker)return;
      if (!item || !['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(code)) return;
      event.preventDefault();
      const size = event.shiftKey ? 6 : 2;
      const dx = code==='ArrowLeft' ? -size : code==='ArrowRight' ? size : 0;
      const dy = code==='ArrowUp' ? -size : code==='ArrowDown' ? size : 0;
      apply({x:item.x+dx,y:item.y+dy},'已微调');
    }
    function draw(g) {
      if (!active) return;
      const highlighted = peek(selected), over = peek(hover);
      g.save();
      if(highlighted)adapter.drawGuide?.(g,highlighted.id);
      function corners(box, colour, length) {
        if (!box) return;
        for (const [x,y,sx,sy] of [[box.left,box.top,1,1],[box.right,box.top,-1,1],[box.left,box.bottom,1,-1],[box.right,box.bottom,-1,-1]]) {
          const left=Math.round(x),top=Math.round(y);
          g.fillStyle='#4c4537';
          g.fillRect(left + (sx<0?1-length:0)-1,top-1,length+2,3);
          g.fillRect(left-1,top+(sy<0?1-length:0)-1,3,length+2);
          g.fillStyle=colour;
          g.fillRect(left + (sx<0?1-length:0),top,length,1);
          g.fillRect(left,top+(sy<0?1-length:0),1,length);
        }
      }
      if (over && over.id !== selected && !drag) corners(over.bounds,'#e8d9a8',3);
      if (highlighted) {
        let bounds = highlighted.bounds;
        if (drag?.moved && drag.item.bounds) {
          const b=drag.item.bounds,dx=drag.patch.x-drag.item.x,dy=drag.patch.y-drag.item.y;
          bounds={left:b.left+dx,top:b.top+dy,right:b.right+dx,bottom:b.bottom+dy};
        }
        corners(bounds,drag?.moved && !drag.result.ok ? '#ff8d76' : '#ffe793',5);
      }
      g.restore();
    }
    picker.addEventListener('change',() => {
      select(picker.value);
      if(selected)message('已选中'+peek(selected).label+'。可旋转、换色或直接拖动。');
    });
    undoButton.addEventListener('click',()=>changeHistory('undo'));
    redoButton.addEventListener('click',()=>changeHistory('redo'));
    turn.addEventListener('click',rotate);
    exitButton.addEventListener('click',exit);
    supply.hidden = typeof adapter.onSupply !== 'function';
    supply.addEventListener('click',() => {exit();adapter.onSupply?.();});
    scene.addEventListener('pointerdown',pointerDown);
    scene.addEventListener('pointermove',pointerMove);
    scene.addEventListener('pointerup',pointerUp);
    // Safari starts its text-selection gesture from touchstart even when the
    // scene has pointer capture. Keep it inside the canvas while editing.
    scene.addEventListener('touchstart',event => {
      if (active && event.cancelable) event.preventDefault();
    },{passive:false});
    for (const type of ['contextmenu','selectstart','dragstart']) {
      scene.addEventListener(type,event => {if (active) event.preventDefault();});
    }
    for (const type of ['pointercancel','lostpointercapture']) scene.addEventListener(type,event => {
      if (drag?.pointer === event.pointerId) cancelDrag();
    });
    scene.addEventListener('pointerleave',() => {
      if (hover && !drag) { hover=null;delete scene.dataset.editHover;adapter.invalidate(); }
    });
    // Capture the editor shortcuts before ordinary scene controls, including the B that exits it.
    document.addEventListener('keydown',event => {
      if (!active) return;
      onKey(event);
      if (event.defaultPrevented) event.stopImmediatePropagation();
    },true);
    window.addEventListener('blur',cancelDrag);
    window.addEventListener('resize',cancelDrag);
    document.addEventListener('visibilitychange',() => {if (document.hidden) cancelDrag();});
    return Object.freeze({enter,exit,draw,get active(){return active;}});
  }
  globalThis.RoomEditor=Object.freeze({create});
})();
