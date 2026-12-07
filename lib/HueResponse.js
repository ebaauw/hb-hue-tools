// hb-deconz-tools/lib/HueResponse.js
//
// Homebridge plug-in for Philips Hue.
// Copyright © 2018-2026 Erik Baauw. All rights reserved.

import { HueError } from 'hb-hue-tools/HueError'

/** Wrapper for Hue API API response.
  * <br>See {@link ApiResponse}.
  * @name ApiResponse
  * @type {Class}
  * @memberof module:hb-hue-tools
  */

/** Hue API error.
  * @extends HttpClient.HttpError
  */
class HueResponse {
  /** Create a new instance of HueApiResponse.
    * @param {HttpClient.HttpResponse} response - The HTTP response.
    */
  constructor (response, apiVersion) {
    this.request = response.request
    this.body = response.jsonBody

    /** @member {object} - An object with the `"success"` API responses.
      */
    this.success = {}

    /** @member {HueError[]} - A list of `"error"` API responses.
      */
    this.errors = []

    if (apiVersion === 1) {
      // Hue API v1 response.
      if (Array.isArray(this.body)) {
        // POST, PUT, DELETE
        for (const id in this.body) {
          const e = this.body[id].error
          if (e != null && typeof e === 'object') {
            this.errors.push(new HueError(e, response))
          }
          const s = this.body[id].success
          if (s != null && typeof s === 'object') {
            for (const path of Object.keys(s)) {
              const keys = path.split('/')
              let obj = this.success
              for (let i = 1; i < keys.length - 1; i++) {
                if (obj[keys[i]] == null) {
                  obj[keys[i]] = {}
                }
                obj = obj[keys[i]]
              }
              obj[keys[keys.length - 1]] = s[path]
            }
          }
        // } else {
          // GET
        }
      }
    }
    if (apiVersion === 2) {
      // Hue API v2 response.
      for (const id in this.body.data) {
        const d = this.body.data[id]
        if (d.rtype != null && d.rid != null) {
          if (this.success[d.rtype] == null) {
            this.success[d.rtype] = {}
          }
          this.success[d.rtype][d.rid] = {}
        }
      }
      for (const id in this.body.errors) {
        const e = this.body.errors[id]
        if (e != null && typeof e === 'object' && e.description !== '') {
          this.errors.push(new HueError(e, response))
        }
      }
    }
  }
}

export { HueResponse }
