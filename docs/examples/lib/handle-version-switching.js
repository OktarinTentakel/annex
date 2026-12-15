(function(){
	function getUrlParameter(name){
		name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
		var regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
		var results = regex.exec(location.search);
		return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
	}

	function supportsDynamicImport(){
		try {
			new Function('import("")');
			return true;
		} catch (err) {
			return false;
		}
	}

	var	IS_SERVED_WITH_FILE_PROTOCOL = location.protocol.indexOf('file') === 0,
		SUPPORTS_ES6_MODULES = supportsDynamicImport();

	if( IS_SERVED_WITH_FILE_PROTOCOL || !SUPPORTS_ES6_MODULES ){
		console.warn(
			'annex is made of ES modules, which need a browser supporting dynamic imports and a page served over http(s), '
			+'not from the file system'
		);
	}

	function addVersionSwitcher(){
		var version = getUrlParameter('version');
		if( version !== 'source' ){
			version = 'dist';
		}

		console.info('Active Version: '+version);
		window.__ANNEX_VERSION__ = version;

		var nav = document.createElement('nav');
		nav.innerHTML =
			'<div class="nav-wrapper light-blue">'
				+'<ul>'
					+ (
						(/\/(index\.html)?$/.test(window.location.pathname))
							? ''
							: '<li><a href="./index.html"><i class="material-icons">arrow_back</i></a></li>'
					)
					+'<li'+(version === 'dist' ? ' class="active"' : '')+'><a class="dist" href="?version=dist">Use Dist</a></li>'
					+'<li'+(version === 'source' ? ' class="active"' : '')+'><a class="source" href="?version=source">Use Source</a></li>'
				+'</ul>'
			+'</div>'
		;

		var header = document.querySelector('header');
		header.insertBefore(nav, header.firstChild);
	}

	addVersionSwitcher();
})();
