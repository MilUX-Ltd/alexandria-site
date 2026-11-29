// Loads the Cloudflare Web Analytics counter on the live site only, so test
// runs, local builds and pull request previews are never counted (record
// 0007). The counter itself strips the query string before it reports a page.
(function () {
  var me = document.currentScript;
  var config = me && me.getAttribute('data-cf-beacon');
  if (!config || window.location.hostname !== 'alexandria.milux.co.uk') return;
  var beacon = document.createElement('script');
  beacon.defer = true;
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.setAttribute('data-cf-beacon', config);
  document.head.appendChild(beacon);
})();
