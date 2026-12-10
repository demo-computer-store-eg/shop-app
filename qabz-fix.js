/* m152: in-page confirm for the قبض / صرف save path and the تحويل (transfer) path.
   Some browsers auto-dismiss the native window.confirm, which cancels the save.
   This shows the same question in an in-app dialog with موافق / إلغاء and only
   then runs the app's own save function (unchanged) with the confirm answered. */
(function () {
  function uiConfirm(msg) {
    return new Promise(function (res) {
      var old = document.getElementById('uicf');
      if (old) old.remove();
      var w = document.createElement('div');
      w.id = 'uicf';
      w.setAttribute('role', 'dialog');
      w.setAttribute('aria-modal', 'true');
      w.style.cssText = 'position:fixed;inset:0;background:rgba(10,20,40,.55);display:flex;align-items:center;justify-content:center;z-index:80;padding:16px';
      var box = document.createElement('div');
      box.style.cssText = 'background:#fff;border-radius:10px;max-width:460px;width:100%;overflow:hidden;box-shadow:0 12px 40px #0005;direction:rtl';
      var bar = document.createElement('div');
      bar.style.cssText = 'background:linear-gradient(135deg,#0b1b3a,#0b3fb3);color:#fff;padding:12px 16px;font-weight:bold;font-size:16px';
      bar.textContent = 'تأكيد';
      var body = document.createElement('div');
      body.style.cssText = 'padding:16px;font-size:15px;line-height:1.9;white-space:pre-line;color:#14213d';
      body.textContent = msg;
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;padding:0 16px 16px';
      var ok = document.createElement('button');
      ok.type = 'button';
      ok.textContent = 'موافق';
      ok.style.cssText = 'flex:1;margin:0;background:var(--green,#1b7a3d);color:#fff;border:0;border-radius:6px;padding:11px;font:inherit;font-weight:bold;cursor:pointer';
      var no = document.createElement('button');
      no.type = 'button';
      no.textContent = 'إلغاء';
      no.style.cssText = 'flex:1;margin:0;background:#e8edf8;color:#0b1b3a;border:1px solid #d3dceb;border-radius:6px;padding:11px;font:inherit;font-weight:bold;cursor:pointer';
      row.appendChild(ok);
      row.appendChild(no);
      box.appendChild(bar);
      box.appendChild(body);
      box.appendChild(row);
      w.appendChild(box);
      document.body.appendChild(w);
      function done(v) {
        document.removeEventListener('keydown', key);
        w.remove();
        res(v);
      }
      function key(e) {
        if (e.key === 'Escape') done(false);
      }
      document.addEventListener('keydown', key);
      ok.onclick = function () { done(true); };
      no.onclick = function () { done(false); };
      try { ok.focus(); } catch (e) {}
    });
  }

  /* ---------- قبض / صرف ---------- */
  var orig = window.qabzSave;
  if (typeof orig === 'function') {
    window.qabzSave = function () {
      var msg = null, prev = window.confirm, r;
      window.confirm = function (m) { msg = m; return false; };
      try { r = orig(); } finally { window.confirm = prev; }
      if (msg === null) return r;
      return uiConfirm(msg).then(function (ok) {
        if (!ok) return;
        var p;
        window.confirm = function () { return true; };
        try { p = orig(); } finally { window.confirm = prev; }
        return p;
      });
    };
  }

  /* ---------- تحويل بين الصناديق ----------
     The transfer button's handler (trInit -> #tfg.onclick) builds its own
     native confirm and stops there when it is answered "no", before it calls
     transfer_funds. So: run it once with confirm answering "no" to capture the
     exact question it asks, show that question in the in-page dialog, and on
     موافق run the same handler once more with the confirm answered "yes". */
  function transferWithDialog(btn) {
    var msg = null, prev = window.confirm;
    window.confirm = function (m) { msg = m; return false; };
    try { btn.onclick(); } finally { window.confirm = prev; }
    if (msg === null) return;               /* it stopped on a validation check */
    return uiConfirm(msg).then(function (ok) {
      if (!ok) return;
      var p;
      window.confirm = function () { return true; };
      try { p = btn.onclick(); } finally { window.confirm = prev; }
      return p;
    });
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var btn = (t && t.closest) ? t.closest('#tfg') : null;
    if (!btn || typeof btn.onclick !== 'function') return;
    e.preventDefault();
    e.stopPropagation();
    transferWithDialog(btn);
  }, true);
})();
