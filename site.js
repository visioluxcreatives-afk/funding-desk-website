(function () {
  var $ = function (s) { return document.querySelector(s); };
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var read = function (el, lo, hi, d) { var n = parseFloat(el.value); return isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
  function render() {
    var eq = read($('#eq'), 100, 1e9, 25000), risk = read($('#rk'), 0, 100, 2.5), gain = read($('#pf'), 0, 100, 5);
    var rows = '', e = eq;
    for (var d = 1; d <= 10; d++) {
      var r = e * risk / 100, p = e * gain / 100, end = e + p;
      rows += '<tr' + (d === 1 ? ' class="today"' : '') + '><td>' + d + '</td><td>' + money(e) + '</td><td>' + money(r) + '</td><td>' + (r / 250).toFixed(2) + '</td><td>' + money(p) + '</td><td>' + money(end) + '</td></tr>';
      e = end;
    }
    $('#rows').innerHTML = rows;
    $('#sum').innerHTML = 'If every day reaches its target, day 10 ends at <b>' + money(e) + '</b>.';
  }
  ['#eq', '#rk', '#pf'].forEach(function (s) { $(s).addEventListener('input', render); });
  render();
})();
(function () {
  var f = document.getElementById('join'); if (!f) return;
  var msg = document.getElementById('jmsg'), btn = f.querySelector('button');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = f.email.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.textContent = 'Enter a valid email address.'; return; }
    btn.disabled = true; msg.textContent = 'Saving...';
    fetch('/api/join', { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'fundingdesk' }, body: JSON.stringify({ email: email }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) { if (x.ok) { msg.textContent = 'Thanks. You are on the list.'; f.email.value = ''; } else { msg.textContent = x.j.error || 'Could not save your email. Try again.'; } })
      .catch(function () { msg.textContent = 'No connection. Try again.'; })
      .then(function () { btn.disabled = false; });
  });
})();
