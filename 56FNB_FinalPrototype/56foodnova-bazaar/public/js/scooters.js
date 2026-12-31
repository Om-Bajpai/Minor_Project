(function(){
  'use strict';
  var root=document.documentElement;
  // Fewer scooters on low-power devices.
  var cores=navigator.hardwareConcurrency||4, mem=navigator.deviceMemory||4;
  if(cores<=2||mem<=2) root.classList.add('sc-lite');
  // Pause the decorative animation while the tab is hidden.
  document.addEventListener('visibilitychange',function(){
    root.classList.toggle('sc-paused',document.hidden);
  });
})();
