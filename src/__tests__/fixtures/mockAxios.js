import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

// axios-mock-adapter can't handle the prototype-less headers of axios >= 0.32.
// Remove once https://github.com/ctimmerm/axios-mock-adapter/issues/415 is fixed.
export default function mockAxios() {
    const mock = new MockAdapter(axios);
    const mockAdapter = axios.defaults.adapter;
    axios.defaults.adapter = config =>
        mockAdapter({ ...config, headers: { ...config.headers } });
    return mock;
}
