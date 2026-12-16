// generated from source/images.js by `make build`, edit the doc blocks there, never this file
/*!
 * Module Images
 */
/**
 * @namespace Images:preload
 */
/**
 * Preloads images by URL, so that subsequent usages are served from browser cache.
 * Images can be preloaded anonymously or with a given name. So you can either just use the url again,
 * or, to be super-sure, call the method again, with just the image name to get the preloaded image itself.
 *
 * The function returns a Deferred, which resolves, after the images have loaded, with either an array of preloaded
 * images or a single image, if only one has been defined. The Deferred contains all images newly created for
 * preloading on the provision property before the Deferred resolves.
 *
 * @param {(String|String[]|Object.<String, String>)} images - a URL, an array of URLs or a plain object containing named URLs. In case the string is an already used name, the image object from the named preloaded images cache is returned.
 * @returns {Basic.Deferred<Image|Image[]>|Image} either a Deferred, resolving after images are preloaded, or a requested cached image
 *
 * @memberof Images:preload
 * @alias preload
 * @example
 * preload([url1, url2, url3]).then(images => { alert(`loaded ${images.length} images`); });
 * const provisionalImage preload({name1 : url1, name2 : url2}}).provision.name1;
 * const preloadedImage = preload('name1');
 */
export declare function preload(images: (string | string[] | Record<string, string>)): Basic.Deferred<Image | Image[]> | Image;
/**
 * @namespace Images:loaded
 */
/**
 * Fixes problems with image "load" events and fires the event even in case the image is already loaded or served from
 * browser cache. So repeated calls to this method on the same loaded image will actually work.
 *
 * Also supports imgs inside picture elements, while automatically handling the polyfills respimage and picturefill if
 * present in window. Make sure to apply this method to the img _inside_ the picture and _not_ on the picture itself!
 *
 * Define "dimensionsNeeded" if your definition of "loaded" includes, that the loaded image should already have usable
 * image dimensions for layouting. Use this, if you need to do calculations based on image dimensions after load.
 * Dimensions are determined using the images "naturalWidth".
 *
 * The function returns a Deferred, which resolves, after the images have loaded, with either an array of loaded
 * images or a single image, if only one has been defined. The Deferred contains all initially given images on the
 * provision property before the Deferred resolves.
 *
 * @param {Image|Array<Image>} images - an image or an array of images
 * @param {?Boolean} [dimensionsNeeded=false] - tells the check if we expect the loaded image to have readable dimensions
 * @returns {Basic.Deferred<Image|Image[]>} a Deferred, resolving after all given images have loaded
 *
 * @memberof Images:loaded
 * @alias loaded
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/naturalWidth
 * @example
 * loaded(image).then(image => { image.classList.remove('hidden'); });
 * loaded([image1, image2, image3]).then(images => { alert(`all ${images.length} images have loaded`); })
 */
export declare function loaded(images: Image | Array<Image>, dimensionsNeeded?: boolean | null): Basic.Deferred<Image | Image[]>;
//# sourceMappingURL=images.d.ts.map