// Plays the hero video unless the visitor prefers reduced motion
(function () {
	var video = document.getElementById('hero-video');
	var button = document.getElementById('video-toggle');
	function label() { button.textContent = video.paused ? 'Play Video' : 'Pause Video'; }
	video.addEventListener('play', label);
	video.addEventListener('pause', label);
	button.addEventListener('click', function () { video.paused ? video.play().catch(label) : video.pause(); });
	if (!matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(label);
})();
