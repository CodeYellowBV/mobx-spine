# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.30.1] - 2026-12-08

### Fixed

- `store.fetch()` and `model.fetch()` only resolve with `null` for requests superseded by `cancelPreviousFetch`. Since 0.30.0 any cancelled request resolved with `null`, and for a store, a request cancelled by the app's own `cancelToken` left `isLoading` stuck on `true`. Other cancelled requests reject again, as in 0.29.
- `store.fetch({ cancelPreviousFetch: true })` no longer resets the store's pending request count, which made `isLoading` wrong for good when the store had other pending requests (e.g. a save wrapped in `wrapPendingRequestCount`).

## [0.30.0] - 2026-12-04

First release with a changelog. The sections for older versions were added
afterwards, based on the git history and the old GitHub releases.

### Added

- Add a `cancelPreviousFetch` option to `store.fetch()`, which aborts the store's previous requests so stale responses are ignored (#146).
- Add the MIT license text (#145).

### Changed

- [T54667] Update axios from 0.27.2 to 0.35.0.
  Axios 0.28 and newer serialize query params differently: an object in `params` is sent as `key[sub]=value` instead of JSON, and a moment through `toString()` instead of its ISO string. Binder's own params (filters, `with`, `order_by`, `limit`) are not affected. If your app puts objects or moments in query params, serialize them yourself, e.g. `JSON.stringify(value)` or `date.toISOString()`.
- [T54667] Declare luxon as a peer dependency (`^1.28.1 || ^2.5.2 || ^3.2.1`). Projects that don't have luxon installed yet need to add it.
- [T54667] Switch development from yarn to pnpm and run CI on Node 18, 22 and 24.

### Fixed

- [T54667] Send `FormData` bodies as multipart instead of JSON, so file uploads keep working with axios 0.28 and newer.

## [0.29.1] - 2023-11-22

### Added

- Relations can be defined as `@observable breed = this.relation(Breed)`, which supports inheritance. Overriding `relations()` still works.

## [0.28.5] - 2023-04-12

### Added

- Add a `cancelPreviousFetch` option to `model.fetch()`, which aborts the model's previous request.

### Changed

- Update axios from 0.18.0 to 0.27.2.
- Raise the minimum peer dependency versions: lodash 4.17.21, mobx 4.15.7 or 5.15.7, and moment 2.29.4.
- Throw a clear error when saving with a relation that is not defined on the model.
- Speed up parsing of relations from the backend response.

### Fixed

- Keep related models in the order of the ids given by the backend.

## [0.28.4] - 2021-11-26

No changes, only a version bump.

## [0.28.3] - 2021-11-26

### Added

- Files (`Blob`s) in request data are automatically sent as form data in the format Django Binder understands.

### Changed

- `model.save()` also saves relations when given the `relations` option.

### Removed

- **Breaking change**: remove `model.saveAll()`. Use `model.save({ relations: [...] })` instead.

## [0.28.2] - 2021-06-17

### Fixed

- Clear a relation when the parsed value is not something that can be parsed, instead of keeping the old data.

## [0.28.1] - 2021-03-30

### Changed

- Describe the basic features in the README.

### Fixed

- Fix the instance check, parsing and formatting of luxon dates in `Casts`.

## [0.28.0] - 2020-07-31

### Added

- Add luxon support to `Casts`.

## [0.27.0] - 2020-03-06

### Added

- Add `pickFields` and `omitFields` to models, to choose which fields are sent to the backend (#80).

## [0.26.8] - 2020-01-22

### Fixed

- Add a missing return statement, so saving a model returns the response again.

## [0.26.7] - 2019-12-05

### Changed

- Move the `data` and `mapData` options to `model.toBackend()`. They now also work when saving relations.

## [0.26.6] - 2019-11-18

### Fixed

- Fix the parsing of reverse relations, which 0.26.5 did not fully solve.

## [0.26.5] - 2019-11-18

### Fixed

- Attempt to fix the parsing of reverse one-to-one relations.

## [0.26.4] - 2019-11-04

### Added

- Add `data` and `mapData` options to `model.save()`, to override the data that is sent.

## [0.26.3] - 2019-09-18

### Fixed

- Fix parsing file fields from the backend.

## [0.26.2] - 2019-09-18

### Fixed

- Fix bugs when saving file fields.
- File previews no longer depend on react-dropzone.

## [0.26.1] - 2019-08-27

### Fixed

- Allow mobx 5 as a peer dependency.

## [0.26.0] - 2019-08-06

### Changed

- Datetimes are sent to the backend in UTC.

## [0.25.1] - 2019-07-23

### Fixed

- Commit the built version, which was missing from the 0.25.0 tag.

## [0.25.0] - 2019-07-18

### Added

- Add `fileFields()` to models, to support saving and deleting files.

## [0.23.3] - 2019-01-27

### Fixed

- Fix a warning when sorting a store.

## [0.23.2] - 2019-01-21

### Fixed

- Always allow going to page 1 of a store.

## [0.23.1] - 2019-01-03

### Fixed

- Clearing an empty store no longer marks it as changed.

## [0.23.0] - 2018-11-21

### Changed

- Binder API only: `limit: null` is sent as `limit=none`.

## [0.22.0] - 2018-11-08

### Fixed

- Use the backend's key instead of the repository name for nested reverse relations.

## [0.21.0] - 2018-11-02

### Changed

- Clear `hasUserChanges` after a successful save, also on the saved relations.

## [0.20.0] - 2018-10-24

### Changed

- Only send relations that were actually changed when saving with `onlyChanges`.
- Make `model.toBackendAll()` simpler and faster.

## [0.19.4] - 2018-10-22

### Added

- Add `buildFetchData()` to models and stores, which can be overridden to customize the fetch data.
- Support reverse relations without a list of ids in the main data.

## [0.19.3] - 2018-07-16

### Added

- Add a `params` option to the store constructor.

## [0.19.2] - 2018-07-02

### Fixed

- A failed fetch no longer leaves the model or store in a loading state.

## [0.19.1] - 2018-06-17

Same changes as 0.19.0, released from master.

## [0.19.0] - 2018-06-17

### Changed

- **Breaking change**: upgrade to mobx 4. Mobx 3 is no longer supported.

## [0.18.7] - 2018-06-12

### Added

- `store.fetch()` resolves with the original response.

## [0.18.6] - 2018-06-04

### Added

- `model.saveAll()` resolves with the response.

## [0.18.5] - 2018-05-31

### Changed

- Update dependencies.

## [0.18.4] - 2018-04-29

### Fixed

- Clear a relation when the backend returns it as empty.

## [0.18.3] - 2018-04-28

### Added

- Add `validationErrorFormatter` to models, to customize how validation errors are formatted.

### Fixed

- A virtual store follows the loading state of the original store.

## [0.18.2] - 2018-03-31

### Changed

- `parseBackendValidationErrors()` is a method of `BinderApi` now, so it can be overridden.
- Show a clear error when a many-to-many relation is not set up correctly in the backend.

### Fixed

- Casts treat `undefined` the same as `null`.

## [0.18.1] - 2017-12-20

### Added

- Handle CSRF failures automatically: if the CSRF token is invalid, it is fetched again.

## [0.18.0] - 2017-12-19

### Added

- Add `store.forEach()`.

### Changed

- **Breaking change**: replace the method `model.isChanged()` with the computed value `model.hasUserChanges`, so React re-renders when it changes.

## [0.17.6] - 2017-11-23

### Fixed

- Fix initializing unbalanced relations (#61).

## [0.17.5] - 2017-11-03

### Fixed

- Fix parsing the new ids of models in a store after `model.saveAll()`.

## [0.17.4] - 2017-11-01

### Fixed

- Relations get their new id after `model.saveAll()`.

## [0.17.3] - 2017-10-30

### Fixed

- Send the primary key when saving a model with `onlyChanges`.

## [0.17.2] - 2017-10-30

### Added

- Track the changes made by the user, and add an `onlyChanges` option to save only those.
- Allow request options in `model.delete()` (#58).

## [0.17.1] - 2017-10-04

### Fixed

- Fix an incorrect reference to the CommonJS build.

## [0.17.0] - 2017-09-28

### Changed

- `model.setInput()` works on relations.
- axios is a normal dependency instead of a peer dependency.
- Ship a CommonJS build instead of UMD.

## [0.16.6] - 2017-09-18

### Added

- Add an option to `model.toBackend()` to only include specific fields.

## [0.16.5] - 2017-08-03

### Added

- Allow request options in `model.save()` and `model.saveAll()`.

## [0.16.4] - 2017-08-03

### Added

- Allow overriding the `url` when fetching or saving.

## [0.16.3] - 2017-07-28

### Fixed

- `store.setPage()` no longer checks the number of pages when it also fetches the store.

## [0.16.2] - 2017-07-24

### Fixed

- Passing a custom content type header no longer resets all other headers.

## [0.16.1] - 2017-07-23

### Added

- `model.fetch()` and `store.fetch()` pass options to the API class, e.g. `model.fetch({ skipRequestError: true })`.

## [0.16.0] - 2017-07-14

### Added

- Support nested validation errors from the backend, which are set on the nested model.
- Add `model.setInput(name, value)`, which sets user input and clears the validation errors of that field.

### Fixed

- Clear backend validation errors after a save.

## [0.15.3] - 2017-07-04

### Added

- Add `store.getByIds()`.

### Fixed

- Fix parsing a store relation behind a nullable foreign key.

## [0.15.2] - 2017-06-22

### Fixed

- Fix a regression from 0.14.0 when the response of a multi-PUT is empty.

## [0.15.1] - 2017-06-21

### Fixed

- Fix parsing an empty relation from the backend.

## [0.15.0] - 2017-06-21

### Changed

- **Breaking change**: the model methods `toBackendAttrKey` and `fromBackendAttrKey` are static.

### Fixed

- Convert relations to snake_case when fetching a store.

## [0.14.0] - 2017-06-20

### Added

- Generate the `url` of a model or store from `backendResourceName` if that is set.

### Fixed

- Store the new id in the model after a multi-PUT.

## [0.13.4] - 2017-06-16

### Fixed

- Correctly de-duplicate deeper nested relations when saving.

## [0.13.3] - 2017-06-16

### Added

- Allow unsubscribing a virtual store.

### Changed

- Show the actual value when `parse()` gets an invalid value.

### Fixed

- De-duplicate relations when saving with `model.toBackendAll()`.

## [0.13.2] - 2017-06-06

### Fixed

- `model.saveAll()` no longer gives a negative id to relations that are not sent to the backend.

## [0.13.1] - 2017-05-29

### Changed

- Throw an error when a model defines an attribute that mobx-spine uses internally, e.g. `@observable url`.

### Fixed

- Fix several problems with deeply nested relations and relations in snake_case (#39).

## [0.13.0] - 2017-05-22

### Added

- Sort the models in a store with a `comparator`.
- Allow changing or disabling the conversion between snake_case and camelCase with `toBackendAttrKey` and `fromBackendAttrKey`.

### Changed

- **Breaking change**: throw an error when an observable and a relation have the same name.

## [0.12.2] - 2017-05-11

### Fixed

- Fix the Babel setup of the 0.12.1 build.

## [0.12.1] - 2017-05-11

### Changed

- Transpile the build to support older environments.

## [0.12.0] - 2017-05-11

### Added

- Add `store.virtualStore()`, to filter a store while staying in sync with the original.
- Add `model.saveFromBackend()`, to parse custom save responses.

### Changed

- **Breaking change**: `model.saveAll()` only saves the relations it is given, e.g. `model.saveAll({ relations: ['owner'] })`.

### Fixed

- Binder API only: convert relations in `?with=` to snake_case.

## [0.11.4] - 2017-05-05

### Added

- The `url` of a store can be a method.

## [0.11.3] - 2017-05-05

### Fixed

- Handle a backend that does not return the full response in a multi-PUT.

## [0.11.2] - 2017-05-01

### Fixed

- Apply timezones when using `Casts.datetime`.

## [0.11.1] - 2017-05-01

### Fixed

- `model.clear()` correctly clears observable arrays and objects that were mutated.

## [0.11.0] - 2017-05-01

### Added

- Add an `initialize()` method to models and stores, which can be overridden to run code on creation.
- Add `model.setFetchParams()`, to set default query parameters for fetching.

## [0.10.0] - 2017-04-27

### Added

- Add `store.removeById()`.

### Fixed

- Fix `backendResourceName` with multiple relations of the same name.

## [0.9.0] - 2017-04-18

### Added

- Add `backendResourceName` to models and stores, for when the backend uses a different name for a relation.

## [0.8.0] - 2017-04-14

### Added

- Add a globally unique `cid` to models, e.g. to use as a React `key`.

### Changed

- Allow newer versions of axios.
- Use `module` instead of `browser` in `package.json` for the ES2015 build.

### Fixed

- Accept moment instances with a custom locale.

## [0.7.1] - 2017-03-29

### Fixed

- Fix parsing Model -> Store -> Model relations (#17).

## [0.7.0] - 2017-03-27

### Added

- Allow query parameters in `model.save()` and `model.delete()`.

## [0.6.0] - 2017-03-27

### Added

- Add `Casts.enum`.
- Add `skipRequestError` and `skipFormatter` options to `BinderApi` requests.

## [0.5.0] - 2017-03-23

### Added

- Add attribute casting, with `Casts.date` and `Casts.datetime`. This makes moment a peer dependency.

### Changed

- Throw an error when adding a model to a store that already has a model with the same id.

## [0.4.0] - 2017-03-16

### Added

- Add `onRequestError` to `BinderApi`, which is called for every failed request.

### Changed

- **Breaking change**: stores only accept one argument, the `options`.
- **Breaking change**: `primaryKey` on a model is static.
- `model.delete()` removes the model from its store after the request is finished. Use `{ immediate: true }` for the old behavior.
- `model.parse()` and `store.parse()` return `this`.

## [0.3.0] - 2017-03-12

### Added

- Add `model.saveAll()`, to save nested models in one request ("multi-PUT").

## [0.2.2] - 2017-03-12

### Changed

- Throw an error when `parse()` gets something other than an object (models) or an array (stores).
- Throw an error when a model or store has no url, or when a Binder url has no trailing slash.
- Throw an error when a store is initialized directly with data.

### Fixed

- Remove the hardcoded `id` primary key in some places.

## [0.2.1] - 2017-03-07

### Added

- Add a UMD build.

## [0.2.0] - 2017-03-07

First tagged release, under the new name mobx-spine.
