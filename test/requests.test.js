import path from 'node:path';
import test from 'ava';
import express from 'express';
import cors from 'cors';

import {
	createFetchRequest,
	createJsonRequest,
	RestfulJsonClient,
	createJsRequest,
	createCssRequest,
	createHtmlRequest
} from '#annex/requests.js';



// every response waits a little, so requests with {timeout : 1} reliably time out, even against a local server
const RESPONSE_DELAY_MS = 50;

// the test server's address, set when it listens, on a free port the system picks
let baseUrl;



// a small stand-in for a JSON REST API: posts with numeric ids, which answers writes without storing anything
function createPost(id, data={}){
	return {
		userId : 1,
		id,
		title : `post ${id}`,
		body : `the text of post ${id}`,
		...data,
	};
}



test.before(assert => {
	return new Promise(resolve => {
		const server = express();

		server.use((request, response, fNext) => {
			setTimeout(fNext, RESPONSE_DELAY_MS);
		});
		// the page's origin echoed back, since requests with credentials are refused an allowed origin of "*"
		server.use(cors({origin : true, credentials : true}));
		// any body counts as JSON, also one sent without a content type
		server.use(express.json({type : () => true}));

		server.get('/posts/:id', (request, response) => {
			response.json(createPost(parseInt(request.params.id, 10)));
		});
		server.post('/posts', (request, response) => {
			response.status(201).json({...request.body, id : 101});
		});
		server.put('/posts/:id', (request, response) => {
			response.json({...request.body, id : parseInt(request.params.id, 10)});
		});
		server.patch('/posts/:id', (request, response) => {
			response.json(createPost(parseInt(request.params.id, 10), request.body));
		});
		server.delete('/posts/:id', (request, response) => {
			response.json({});
		});

		server.use(express.static(
			path.resolve(process.cwd(), './test/assets'),
			{
				setHeaders(res, filePath) {
					if (/\.(?:mjs|cjs|js)$/i.test(filePath)) {
						res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
					}
				}
			}
		));

		assert.context.server = server.listen(0, '127.0.0.1', () => {
			baseUrl = `http://127.0.0.1:${assert.context.server.address().port}`;
			resolve();
		});
	});
});



test.after(assert => {
	return new Promise(resolve => {
		assert.context.server.close(() => { resolve(); });
	});
});



test.serial('createFetchRequest', assert => {
	return new Promise((resolve, reject) => {
		let endCount = 0;
		function end(error){
			endCount++;

			if( error ){
				reject(error);
			} else if( endCount === 8 ){
				resolve();
			}
		}

		try {
			createFetchRequest(`${baseUrl}/posts/1`).execute()
				.then(response => {
					return response.json();
				})
				.then(post => {
					assert.truthy(post.id);
					end();
				})
				.catch(error => {
					end(error);
				})
			;

			createFetchRequest(`${baseUrl}/posts/1`, {timeout : 1}).execute()
				.then(response => {
					return response.json();
				})
				.then(() => {
					end(new Error('should have timed out'));
				})
				.catch(error => {
					if( error.message === 'timeout' ){
						end();
					} else {
						end(new Error('should have timed out'));
					}
				})
			;

			createFetchRequest(`${baseUrl}/posts`, {
				method : 'POST',
				body : JSON.stringify({
					title : 'foo',
					body : 'bar',
					userId : 1,
				}),
				headers: {
					'Content-type' : 'application/json; charset=UTF-8',
				}
			}).execute()
				.then(response =>{
					return response.json();
				})
				.then(post => {
					assert.is(post.title, 'foo');
					assert.is(post.userId, 1);
					end();
				})
				.catch(error => {
					end(error);
				})
			;

			createFetchRequest(`${baseUrl}/posts`, {
				method : 'POST',
				body : JSON.stringify({
					title : 'foo',
					body : 'bar',
					userId : 1,
				}),
				headers: {
					'Content-type' : 'application/json; charset=UTF-8',
				},
				timeout : 1
			}).execute()
				.then(() => {
					end(new Error('should have timed out'));
				})
				.catch(error => {
					if( error.message === 'timeout' ){
						end();
					} else {
						end(new Error('should have timed out'));
					}
				})
			;

			createFetchRequest(`${baseUrl}/posts/1`, {
				method : 'PATCH',
				body : JSON.stringify({
					title : 'foo',
				}),
				headers : {
					'Content-type' : 'application/json; charset=UTF-8',
				}
			}).execute()
				.then(response => {
					return response.json();
				})
				.then(post => {
					assert.is(post.title, 'foo');
					end();
				})
				.catch(error => {
					end(error);
				})
			;

			createFetchRequest(`${baseUrl}/posts/1`, {
				method : 'DELETE'
			}).execute()
				.then(response => {
					return response.json();
				})
				.then(post => {
					assert.is(Object.keys(post).length, 0);
					end();
				})
				.catch(error => {
					end(error);
				})
			;

			createFetchRequest(`${baseUrl}/posts/1`).execute()
				.then(response => {
					return response.text();
				})
				.then(post => {
					assert.true(post.length > 0);
					end();
				})
				.catch(error => {
					end(error);
				})
			;


			createFetchRequest(`${baseUrl}/img/annex.png`).execute()
				.then(response => {
					assert.true(response.ok);
					assert.is(response.status, 200);
					return response.blob();
				})
				.then(image => {
					assert.true(image.type !== undefined);
					assert.true(image.size > 0);
					end();
				})
				.catch(error => {
					end(error);
				})
			;

			createFetchRequest(`${baseUrl}/img/404.png`).execute()
				.then(response => {
					assert.false(response.ok);
					assert.is(response.status, 404);
					return response.blob();
				})
				.then(image => {
					assert.true(image.type !== undefined);
					end();
				})
				.catch(error => {
					end(error);
				})
			;
		} catch(ex){
			end(ex);
		}
	});
});



test.serial('createJsonRequest', assert => {
	return new Promise((resolve, reject) => {
		let endCount = 0;
		function end(error){
			endCount++;

			if( error ){
				reject(error);
			} else if( endCount === 5 ){
				while( document.body.firstChild ){
					document.body.removeChild(document.body.firstChild);
				}
				resolve();
			}
		}

		try {
			createJsonRequest(`${baseUrl}/posts/1`)
				.execute()
				.then(json => {
					assert.is(typeof json, 'object');
					assert.truthy(json.id);
					end();
				})
				.catch(error => {
					end(error);
				})
			;

			createJsonRequest(`${baseUrl}/posts/1`, {timeout : 1})
				.execute()
				.then(() => {
					end(new Error('should have timed out'));
				})
				.catch(error => {
					if( error.message === 'timeout' ){
						end();
					} else {
						end(new Error('should have timed out'));
					}
				})
			;

			createJsonRequest(`${baseUrl}/posts/2`)
				.execute('element', document.body, 'request-2')
				.then(jsonElement => {
					assert.is(jsonElement.type, 'application/json');
					assert.is(Object.prototype.toString.call(jsonElement).slice(8, -1), 'HTMLScriptElement');
					assert.true(document.body.querySelectorAll('[data-id="request-2"]').length > 0);

					createJsonRequest(`${baseUrl}/posts/3`)
						.execute('raw', {element : document.body, position : 'prepend'}, 'request-3')
						.then(rawJson => {
							const element = document.body.querySelector('[data-id="request-3"]');

							assert.is(typeof rawJson, 'string');
							assert.true(document.body.querySelectorAll('[data-id="request-3"]').length > 0);
							assert.is(element.nextElementSibling.getAttribute('data-id'), 'request-2');

							createJsonRequest(`${baseUrl}/posts/4`)
								.execute(null, {element, position : 'beforebegin'}, 'request-4')
								.then(json => {
									assert.is(typeof json, 'object');
									assert.true(document.body.querySelectorAll('[data-id="request-4"]').length > 0);
									assert.is(
										document.body.querySelector('[data-id="request-4"]').nextElementSibling.getAttribute('data-id'),
										'request-3'
									);
									end();
								})
								.catch(error => {
									end(error);
								})
							;

							end();
						})
						.catch(error => {
							end(error);
						})
					;

					end();
				})
				.catch(error => {
					end(error);
				})
			;
        } catch(ex){
			end(ex);
		}
	});
});



test.serial('RestfulJsonClient', assert => {
	return new Promise(async (resolve, reject) => {
		let endCount = 0;
		function end(error){
			endCount++;

			if( error ){
				reject(error);
			} else if( endCount === 4 ){
				resolve();
			}
		}

		try {
			const client = new RestfulJsonClient(baseUrl, {credentials : 'include'});

			let config = client.getConfig();
			assert.is(config.url.toString(), `${baseUrl}/`);
			assert.is(config.url.search, '');
			assert.is(config.params.toString(), '');
			assert.is(config.options.credentials, 'include');

			client
				.path('/posts/1')
				.get()
				.then(json => {
					assert.is(typeof json, 'object');
					assert.truthy(json.id);
					end();
				})
				.catch(error => {
					end(error);
				})
			;

			const datetime = new Date('1990-01-31T12:00:00');
			datetime.toString = datetime.toISOString;

			client
				.path('/posts')
				.params({
					foo : [1, 2, {}],
					bar : datetime,
					q : 'lorem'
				})
				.param('foo', 4, true)
				.param('q', 'ipsum')
				.data({
					title : 'foo',
					body : 'bar',
					userId : 1,
				})
				.post()
				.then(json => {
					assert.falsy(client.getConfig().options.headers['Content-Type']);
					assert.is(json.title, 'foo');
					assert.is(json.body, 'bar');
					assert.is(json.userId, 1);
					end();
				})
				.catch(error => {
					end(error);
				})
			;

			config = client.getConfig();
			assert.is(
				config.params.toString(),
				'foo=1&foo=2&foo=%5Bobject+Object%5D&bar=1990-01-31T02%3A30%3A00.000Z&q=ipsum&foo=4'
			);
			assert.is(
				config.url.toString(),
				`${baseUrl}/posts?foo=1&foo=2&foo=%5Bobject+Object%5D&bar=1990-01-31T02%3A30%3A00.000Z&q=ipsum&foo=4`
			);

            client
                .path('posts/1/')
                .params(null)
                .param('q', 'ipsum')
                .param('q', null)
                .patch({title : 'foo'})
                .then(json => {
                    assert.is(json.title, 'foo');
                    assert.not(json.body, 'bar');
                    end();
                })
                .catch(error => {
                    end(error);
                })
            ;

            config = client.getConfig();
            assert.is(config.params.toString(), '');
            assert.is(config.url.toString(), `${baseUrl}/posts/1/`);
            assert.deepEqual(config.data, {
                title : 'foo',
                body : 'bar',
                userId : 1,
            });

            const emptyJson = await client
                .data(null)
                .delete()
            ;

            config = client.getConfig();
            assert.deepEqual(emptyJson, {});
            assert.deepEqual(config.data, {});

            client
                .options({timeout : 1})
                .get()
                .then(() => {
                    end(new Error('should have timed out'));
                })
                .catch(error => {
                    if( error.message === 'timeout' ){
                        end();
                    } else {
                        end(new Error('should have timed out'));
                    }
                })
            ;

            client.options(null);

            config = client.getConfig();
            assert.is(config.options.credentials, 'include');
            assert.is(config.options.timeout, undefined);
		} catch (ex){
			end(ex);
		}
	});
});



test.serial('createJsRequest', assert => {
	return new Promise((resolve, reject) => {
		let endCount = 0;
		function end(error){
			endCount++;
			if( error ){
				reject(error);
			} else if( endCount === 5 ){
				while( document.body.firstChild ){
					document.body.removeChild(document.body.firstChild);
				}

				// we have to defer the end of the test since, for some reason resource requests are being run
				// after inserting sourced elements although nothing is really loaded and load handlers won't fire
				window.setTimeout(() => {
					resolve();
				}, 1000);
			}
		}

		try {
			let now = new Date();

			createJsRequest(`${baseUrl}/js/requests-test.js`)
				.execute()
				.then(jsElement => {
					assert.is(jsElement.tagName.toLowerCase(), 'script');
					assert.is(Object.prototype.toString.call(jsElement).slice(8, -1), 'HTMLScriptElement');
					end();
				})
				.catch(error => {
					end(error);
				})
			;

			createJsRequest(`${baseUrl}/js/requests-test.js`, {timeout : 1})
				.execute()
				.then(() => {
					end(new Error('should have timed out'));
				})
				.catch(error => {
					if( error.message === 'timeout' ){
						end();
					} else {
						end(new Error('should have timed out'));
					}
				})
			;

			createJsRequest(`${baseUrl}/js/requests-test.js`)
				.execute(null, document.body, 'request-2')
				.then(jsElement => {
					assert.is(jsElement.tagName.toLowerCase(), 'script');
					assert.is(Object.prototype.toString.call(jsElement).slice(8, -1), 'HTMLScriptElement');
					assert.true(document.body.querySelectorAll('[data-id="request-2"]').length > 0);

					eval(jsElement.textContent);
					assert.true(now.getTime() < window.TEST_DYNAMIC_LOADING_LAST_EXECUTION.getTime());
					now = window.TEST_DYNAMIC_LOADING_LAST_EXECUTION;

					createJsRequest(`${baseUrl}/js/requests-test.js`)
						.execute('raw', {element : document.body, position : 'prepend'}, 'request-3')
						.then(rawJs => {
							const element = document.body.querySelector('[data-id="request-3"]');
							assert.is(typeof rawJs, 'string');
							assert.true(document.body.querySelectorAll('[data-id="request-3"]').length > 0);
							assert.is(element.nextElementSibling.getAttribute('data-id'), 'request-2');

							eval(rawJs);
							assert.true(now.getTime() < window.TEST_DYNAMIC_LOADING_LAST_EXECUTION.getTime());
							now = window.TEST_DYNAMIC_LOADING_LAST_EXECUTION;

							createJsRequest(`${baseUrl}/js/requests-test.js`)
								.execute('sourced-element', {element, position : 'beforebegin'}, 'request-4', true)
								.then(jsElement => {
									assert.is(jsElement.tagName.toLowerCase(), 'script');
									assert.is(Object.prototype.toString.call(jsElement).slice(8, -1), 'HTMLScriptElement');
									assert.true(document.body.querySelectorAll('[data-id="request-4"]').length > 0);
									assert.is(
										document.body.querySelector('[data-id="request-4"]').nextElementSibling.getAttribute('data-id'),
										'request-3'
									);

									end();
								})
								.catch(error => {
									end(error);
								})
							;

							end();
						})
						.catch(error => {
							end(error);
						})
					;

					end();
				})
				.catch(error => {
					end(error);
				})
			;
        } catch(ex){
			end(ex);
		}
	});
});



test.serial('createCssRequest', assert => {
	return new Promise((resolve, reject) => {
		let endCount = 0;
		function end(error){
			endCount++;
			if( error ){
				reject(error);
			} else if( endCount === 5 ){
				while( document.body.firstChild ){
					document.body.removeChild(document.body.firstChild);
				}

				// we have to defer the end of the test since, for some reason resource requests are being run
				// after inserting sourced elements although nothing is really loaded and load handlers won't fire
				window.setTimeout(() => {
					resolve();
				}, 1000);
			}
		}

		try {
			createCssRequest(`${baseUrl}/css/requests-test.css`)
				.execute()
				.then(cssElement => {
					assert.is(cssElement.tagName.toLowerCase(), 'style');
					assert.is(Object.prototype.toString.call(cssElement).slice(8, -1), 'HTMLStyleElement');
					end();
				})
				.catch(error => {
					end(error);
				})
			;

			createCssRequest(`${baseUrl}/css/requests-test.css`, {timeout : 1})
				.execute()
				.then(() => {
					end(new Error('should have timed out'));
				})
				.catch(error => {
					if( error.message === 'timeout' ){
						end();
					} else {
						end(new Error('should have timed out'));
					}
				})
			;

			createCssRequest(`${baseUrl}/css/requests-test.css`)
				.execute(null, document.body, 'request-2')
				.then(cssElement => {
					assert.is(cssElement.tagName.toLowerCase(), 'style');
					assert.is(Object.prototype.toString.call(cssElement).slice(8, -1), 'HTMLStyleElement');
					assert.true(document.body.querySelectorAll('[data-id="request-2"]').length > 0);
					assert.is(cssElement.textContent, 'h3 {color: pink;}\n');

					createCssRequest(`${baseUrl}/css/requests-test.css`)
						.execute('raw', {element : document.body, position : 'prepend'}, 'request-3')
						.then(rawCss => {
							const element = document.body.querySelector('[data-id="request-3"]');
							assert.is(typeof rawCss, 'string');
							assert.true(document.body.querySelectorAll('[data-id="request-3"]').length > 0);
							assert.is(element.nextElementSibling.getAttribute('data-id'), 'request-2');
							assert.is(rawCss, 'h3 {color: pink;}\n');

							createCssRequest(`${baseUrl}/css/requests-test.css`)
								.execute('sourced-element', {element, position : 'beforebegin'}, 'request-4', 'screen', true)
								.then(cssElement => {
									assert.is(cssElement.tagName.toLowerCase(), 'link');
									assert.is(Object.prototype.toString.call(cssElement).slice(8, -1), 'HTMLLinkElement');
									assert.is(cssElement.getAttribute('rel'), 'stylesheet');
									assert.is(cssElement.getAttribute('media'), 'screen');
									assert.true(document.body.querySelectorAll('[data-id="request-4"]').length > 0);
									assert.is(
										document.body.querySelector('[data-id="request-4"]').nextElementSibling.getAttribute('data-id'),
										'request-3'
									);

									end();
								})
								.catch(error => {
									end(error);
								})
							;

							end();
						})
						.catch(error => {
							end(error);
						})
					;

					end();
				})
				.catch(error => {
					end(error);
				})
			;
        } catch(ex){
			end(ex);
		}
	});
});



test.serial('createHtmlRequest', assert => {
	return new Promise((resolve, reject) => {
		let endCount = 0;
		function end(error){
			endCount++;
			if( error ){
				reject(error);
			} else if( endCount === 6 ){
				while( document.body.firstChild ){
					document.body.removeChild(document.body.firstChild);
				}

				// we have to defer the end of the test since, for some reason resource requests are being run
				// after inserting sourced elements although nothing is really loaded and load handlers won't fire
				window.setTimeout(() => {
					resolve();
				}, 1000);
			}
		}

		try {
			createHtmlRequest(`${baseUrl}/html/requests-test-1.html`)
				.execute('raw', null, 'request-1')
				.then(rawHtml => {
					assert.true(rawHtml.startsWith('<!DOCTYPE html>'));
					end();
				})
				.catch(error => {
					end(error);
				})
			;

			createHtmlRequest(`${baseUrl}/html/requests-test-1.html`, {timeout : 1})
				.execute('raw', null, 'request-1')
				.then(() => {
					end(new Error('should have timed out'));
				})
				.catch(error => {
					if( error.message === 'timeout' ){
						end();
					} else {
						end(new Error('should have timed out'));
					}
				})
			;

			createHtmlRequest(`${baseUrl}/html/requests-test-1.html`)
				.execute()
				.then(htmlElement => {
					assert.is(htmlElement.tagName.toLowerCase(), 'html');
					assert.is(Object.prototype.toString.call(htmlElement).slice(8, -1), 'HTMLHtmlElement');
					end();
				})
				.catch(error => {
					end(error);
				})
			;

			createHtmlRequest(`${baseUrl}/html/requests-test-1.html`)
				.execute(null, document.body, 'request-3', 'body > main > h1')
				.then(htmlElement => {
					assert.is(htmlElement.tagName.toLowerCase(), 'h1');
					assert.is(Object.prototype.toString.call(htmlElement).slice(8, -1), 'HTMLHeadingElement');
					assert.true(document.body.querySelectorAll('[data-id="request-3"]').length > 0);
					assert.is(htmlElement.outerHTML, '<h1 data-id="request-3">Lorem Ipsum</h1>');

					createHtmlRequest(`${baseUrl}/html/requests-test-1.html`)
						.execute('raw', {element : document.body, position : 'prepend'}, 'request-4', 'h1 ~ p', true)
						.then(rawHtml => {
							const element = document.body.querySelectorAll('[data-id="request-4"]')[1];
							assert.is(typeof rawHtml, 'string');
							assert.true(document.body.querySelectorAll('[data-id="request-4"]').length > 0);
							assert.is(element.nextElementSibling.getAttribute('data-id'), 'request-3');
							assert.is(rawHtml, '<p>dolor sit amet</p><p>foobar baz foo</p>');

							createHtmlRequest(`${baseUrl}/html/requests-test-2.html`)
								.execute('element', {element, position : 'beforebegin'}, 'request-5')
								.then(htmlElements => {
									assert.is(htmlElements[0].tagName.toLowerCase(), 'h1');
									assert.is(htmlElements[1].tagName.toLowerCase(), 'p');
									assert.is(Object.prototype.toString.call(htmlElements[0]).slice(8, -1), 'HTMLHeadingElement');
									assert.true(document.body.querySelectorAll('[data-id="request-5"]').length > 0);
									assert.is(
										document.body.querySelectorAll('[data-id="request-5"]')[2].nextElementSibling.getAttribute('data-id'),
										'request-4'
									);

									end();
								})
								.catch(error => {
									end(error);
								})
							;

							end();
						})
						.catch(error => {
							end(error);
						})
					;

					end();
				})
				.catch(error => {
					end(error);
				})
			;
        } catch(ex){
			end(ex);
		}
	});
});
