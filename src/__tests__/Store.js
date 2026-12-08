import axios from 'axios';
import mockAxios from './fixtures/mockAxios';
import { Model, Store, BinderApi } from '../';
import {
    Animal,
    AnimalStore,
    AnimalStoreWithoutApi,
    AnimalStoreWithoutUrl,
    AnimalStoreWithUrlFunction,
    Breed,
    PersonStore,
    PersonStoreResourceName,
} from './fixtures/Animal';
import {
    CustomerStore,
    LocationStore,
    RestaurantStore,
} from './fixtures/Customer';
import animalsWithPastOwnersData from './fixtures/animals-with-past-owners.json';
import animalsWithKindBreedData from './fixtures/animals-with-kind-breed.json';
import personsWithPetsNoIdListData from './fixtures/persons-with-pets-no-id-list.json';
import customersWithTownRestaurants from './fixtures/customers-with-town-restaurants.json';
import customersWithTownRestaurantsUnbalanced from './fixtures/customers-with-town-restaurants-unbalanced.json';
import townsWithRestaurantsAndCustomersNoIdList from './fixtures/towns-with-restaurants-and-customers-no-id-list.json';
import customersWithOldTowns from './fixtures/customers-with-old-towns.json';
import animalsData from './fixtures/animals.json';
import animalsDataIdOne from './fixtures/animals-id-1.json';
import pagination0Data from './fixtures/pagination/0.json';
import pagination1Data from './fixtures/pagination/1.json';
import pagination2Data from './fixtures/pagination/2.json';
import pagination3Data from './fixtures/pagination/3.json';
import pagination4Data from './fixtures/pagination/4.json';

const simpleData = [
    {
        id: 2,
        name: 'Monkey',
    },
    {
        id: 3,
        name: 'Boogie',
    },
    {
        id: 10,
        name: 'Jojo',
    },
];

test('Initialize store with valid data', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    expect(animalStore.length).toBe(3);
    expect(animalStore.models[0].id).toBe(2);
});

test('Chaining parse', () => {
    const animalStore = new AnimalStore().parse([]);

    expect(animalStore).toBeInstanceOf(AnimalStore);
});

test('Initialize store in constructor should throw error', () => {
    expect(() => {
        return new AnimalStore([]);
    }).toThrow(
        'Store only accepts an object with options. Chain `.parse(data)` to add models.'
    );
});

test('Initialize store with invalid option', () => {
    expect(() => {
        return new AnimalStore({ foo: 'bar' });
    }).toThrow('Unknown option passed to store: foo');
});

test('initialize() method should be called', () => {
    const initMock = jest.fn();
    class Zebra extends Store {
        initialize() {
            initMock();
        }
    }

    new Zebra();
    expect(initMock.mock.calls.length).toBe(1);
});

test('at model', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    const model = animalStore.at(1);
    expect(model.id).toBe(3);
});

test('at model (negative)', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    const model = animalStore.at(-1);
    expect(model.id).toBe(10);
});

test('at model (non existent index)', () => {
    const animalStore = new AnimalStore().parse(simpleData);

    expect(() => {
        return animalStore.at(3);
    }).toThrow('Index 3 is out of bounds (max 2).');
    expect(() => {
        return animalStore.at(4);
    }).toThrow('Index 4 is out of bounds (max 2).');
});

test('Model -> Model relation', () => {
    const animalStore = new AnimalStore({
        relations: ['kind.breed'],
    });
    animalStore.parse(simpleData);

    const animal = animalStore.at(0);
    expect(animal.kind.breed).toBeInstanceOf(Breed);
});

test('Store -> Store relation', () => {
    const customerStore = new CustomerStore({
        relations: ['oldTowns.restaurants'],
    });

    customerStore.fromBackend({
        data: customersWithOldTowns.data,
        repos: customersWithOldTowns.with,
        relMapping: customersWithOldTowns.with_mapping,
        reverseRelMapping: customersWithOldTowns.with_related_name_mapping, // undefined!
    });

    expect(customerStore.at(0).oldTowns.map('id')).toEqual([1, 2]);
    expect(
        customerStore
            .at(0)
            .oldTowns.at(0)
            .restaurants.map('id')
    ).toEqual([10, 20]);
});

test('get specific model', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    const model = animalStore.get(3);
    expect(model.id).toBe(3);
});

test('get specific model (loose)', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    const model = animalStore.get('3');
    expect(model.id).toBe(3);
});

test('get array of specific models', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    const models = animalStore.getByIds([2, '3']);
    expect(models.map(m => m.id)).toEqual([2, 3]);
});

test('map models', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    expect(animalStore.map('id')).toEqual([2, 3, 10]);
});

test('sortBy models', () => {
    const animalStore = new AnimalStore().parse(simpleData);

    expect(animalStore.sortBy('name').map(m => m.name)).toEqual([
        'Boogie',
        'Jojo',
        'Monkey',
    ]);
});

test('filter models', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    const models = animalStore.filter(['id', 3]);
    expect(models.length).toBe(1);
});

test('find model', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    const animal = animalStore.find({ name: 'Jojo' });
    expect(animal.id).toBe(10);
});

test('each model', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);
    const ids = [];

    animalStore.each(model => {
        ids.push(model.id);
    });
    expect(ids).toEqual([2, 3, 10]);
});

test('forEach model', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);
    const ids = [];

    animalStore.forEach(model => {
        ids.push(model.id);
    });
    expect(ids).toEqual([2, 3, 10]);
});

test('remove one model', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    const model = animalStore.get(3);
    animalStore.remove(model);
    expect(animalStore.map('id')).toEqual([2, 10]);
});

test('remove multiple models', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    expect(animalStore.map('id')).toEqual([2, 3, 10]);
    const model1 = animalStore.get(3);
    const model2 = animalStore.get(10);
    animalStore.remove([model1, model2]);
    expect(animalStore.map('id')).toEqual([2]);
});

test('remove from model without id', () => {
    const animalStore = new AnimalStore();
    animalStore.parse([{ name: 'A' }, { name: 'B' }]);

    animalStore.at(1).delete();
    expect(animalStore.map('name')).toEqual(['A']);
});

test('remove one model by id', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    animalStore.removeById(3);
    expect(animalStore.map('id')).toEqual([2, 10]);
});

test('remove multiple models by id', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    animalStore.removeById([3, 10]);
    expect(animalStore.map('id')).toEqual([2]);
});

test('remove model by id with invalid number', () => {
    const animalStore = new AnimalStore();
    expect(() => {
        return animalStore.removeById(['q']);
    }).toThrow('Cannot remove a model by id that is not a number: ["q"]');
});

test('add one model', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    const model = animalStore.add({
        id: 20,
    });
    expect(animalStore.map('id')).toEqual([2, 3, 10, 20]);
    expect(model).toBeInstanceOf(Animal);
});

test('add multiple models', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    const models = animalStore.add([
        {
            id: 20,
        },
        {
            id: 21,
        },
    ]);
    expect(animalStore.map('id')).toEqual([2, 3, 10, 20, 21]);
    expect(models).toBeInstanceOf(Array);
    expect(models[0]).toBeInstanceOf(Animal);
});

test('add multiple models with same id', () => {
    const animalStore = new AnimalStore();
    expect(() => {
        return animalStore.add([
            {
                id: 20,
            },
            {
                id: 20,
            },
        ]);
    }).toThrow(
        'A model with the same primary key value "20" already exists in this store.'
    );
});

test('add one model with existing id', () => {
    const animalStore = new AnimalStore().parse(simpleData);
    expect(() => {
        return animalStore.add([
            {
                id: 3,
            },
        ]);
    }).toThrow(
        'A model with the same primary key value "3" already exists in this store.'
    );
});

test('add multiple models without id', () => {
    const animalStore = new AnimalStore().parse(simpleData);
    animalStore.add([
        {
            name: 'King',
        },
        {
            name: 'Alfred',
        },
    ]);
    expect(animalStore.length).toBe(5);
});

test('clear models', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    expect(animalStore.length).toBe(3);
    animalStore.clear();
    expect(animalStore.length).toBe(0);
});

test('virtualStore with basic properties', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    const virtual = animalStore.virtualStore({
        filter: m => m.name.includes('e'),
    });
    expect(virtual.map('id')).toEqual([2, 3]);

    const newModel = animalStore.add({ id: 5, name: 'eeeee' });
    expect(virtual.map('id')).toEqual([2, 3, 5]);

    animalStore.remove(newModel);
    expect(virtual.map('id')).toEqual([2, 3]);

    animalStore.get(2).name = 'aaaaa';
    expect(virtual.map('id')).toEqual([3]);

    // Verify that if the original store is busy, the virtual store is busy
    // as well.
    animalStore.__pendingRequestCount = 1337;
    expect(virtual.__pendingRequestCount).toBe(1337);
});

test('virtualStore unsubscribe', () => {
    const animalStore = new AnimalStore().parse(simpleData);

    const virtual = animalStore.virtualStore({
        filter: m => m.name.includes('555'),
    });
    virtual.unsubscribeVirtualStore();
    animalStore.add({ id: 5, name: '555' });
    // Verify that the virtualStore is not updated anymore.
    expect(virtual.map('id')).toEqual([]);
});

test('backendResourceName defined as not static should throw error', () => {
    class Zebra extends Store {
        backendResourceName = 'blaat';
    }

    expect(() => {
        return new Zebra();
    }).toThrow(
        '`backendResourceName` should be a static property on the store.'
    );
});

test('One-level store relation', () => {
    const animalStore = new AnimalStore({
        relations: ['pastOwners'],
    });

    animalStore.fromBackend({
        data: animalsWithPastOwnersData.data,
        repos: animalsWithPastOwnersData.with,
        relMapping: animalsWithPastOwnersData.with_mapping,
        reverseRelMapping: personsWithPetsNoIdListData.with_related_name_mapping,
    });

    expect(animalStore.at(0).pastOwners).toBeInstanceOf(PersonStore);
    expect(animalStore.get(2).pastOwners.map('id')).toEqual([2, 3]);
    expect(animalStore.get(3).pastOwners.map('id')).toEqual([1]);
});

// This test is a test for Binder-style models where we didn't add an
// m2m_fields list, so the id list is missing from the response.
// However, there is a id mapping back from the related object to the
// main object.
test('One-level store relation without id list (using reverse mapping)', () => {
    const personStore = new PersonStore({
        relations: ['pets'],
    });

    personStore.fromBackend({
        data: personsWithPetsNoIdListData.data,
        repos: personsWithPetsNoIdListData.with,
        relMapping: personsWithPetsNoIdListData.with_mapping,
        reverseRelMapping: personsWithPetsNoIdListData.with_related_name_mapping,
    });

    expect(personStore.at(0).pets).toBeInstanceOf(AnimalStore); // Jon's pets:
    expect(personStore.get(1).pets.map('id')).toEqual([3, 4]);  // Garfield and Odie
    expect(personStore.get(2).pets.map('id')).toEqual([]); // Bobbie has no pets
    expect(personStore.get(3).pets.map('id')).toEqual([2]); // Oessein's pet: "Cat"
});

test('Two-level store relation without id list (using reverse mapping)', () => {
    const locationStore = new LocationStore({
        relations: ['restaurants', 'restaurants.favouriteCustomers'],
    });

    locationStore.fromBackend({
        data: townsWithRestaurantsAndCustomersNoIdList.data,
        repos: townsWithRestaurantsAndCustomersNoIdList.with,
        relMapping: townsWithRestaurantsAndCustomersNoIdList.with_mapping,
        reverseRelMapping: townsWithRestaurantsAndCustomersNoIdList.with_related_name_mapping,
    });

    expect(locationStore.at(0).restaurants).toBeInstanceOf(RestaurantStore); // Restaurants in Hardinxveld
    expect(locationStore.get(1).restaurants.map('id')).toEqual([1, 2]);  // Fastfood and Seafood
    expect(locationStore.get(2).restaurants.map('id')).toEqual([3, 4]); // Taco Bell and Five Guys
    expect(locationStore.get(3).restaurants.map('id')).toEqual([]); // Best has no Restaurants

    const fastfood = locationStore.get(1).restaurants.get(1);
    const seafood = locationStore.get(1).restaurants.get(2);
    const tacoBell = locationStore.get(2).restaurants.get(3);
    const fiveGuys = locationStore.get(2).restaurants.get(4);
    expect(fastfood.favouriteCustomers).toBeInstanceOf(CustomerStore);
    expect(fastfood.favouriteCustomers.map('id')).toEqual([2, 3]);  // Piet and Ingrid

    expect(seafood.favouriteCustomers).toBeInstanceOf(CustomerStore);
    expect(seafood.favouriteCustomers.map('id')).toEqual([1]);  // Henk

    expect(tacoBell.favouriteCustomers).toBeInstanceOf(CustomerStore);
    expect(tacoBell.favouriteCustomers.map('id')).toEqual([]);  // Nobody likes to eat at Taco Bell

    expect(fiveGuys.favouriteCustomers).toBeInstanceOf(CustomerStore);
    expect(fiveGuys.favouriteCustomers.map('id')).toEqual([4, 5]);  // Jos and Sandra
});

test('toJS', () => {
    const animalStore = new AnimalStore();
    animalStore.parse([{ id: 2, name: 'Monkey' }]);
    expect(animalStore.toJS()).toEqual([{ id: 2, name: 'Monkey' }]);
});

test('Non-array given to parse() should throw an error', () => {
    expect(() => {
        const animalStore = new AnimalStore();
        return animalStore.parse(1);
    }).toThrow('Parameter supplied to `parse()` is not an array, got: 1');
});

test('fetch without api', () => {
    const animalStore = new AnimalStoreWithoutApi();
    expect(() => animalStore.fetch()).toThrow(
        'You are trying to perform a API request without an `api` property defined on the store.'
    );
});

test('fetch without url', () => {
    const animalStore = new AnimalStoreWithoutUrl();
    expect(() => animalStore.fetch()).toThrow(
        'You are trying to perform a API request without an `url` property defined on the store.'
    );
});

test('Comparator - manual sort on attribute', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);
    animalStore.comparator = 'name';
    animalStore.sort();

    expect(animalStore.map('name')).toEqual(['Boogie', 'Jojo', 'Monkey']);
});

test('Comparator - manual sort with function', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);
    animalStore.comparator = (a, b) => {
        return b.id - a.id;
    };
    animalStore.sort();

    expect(animalStore.map('id')).toEqual([10, 3, 2]);
});

test('Comparator - initial automatic sort', () => {
    const animalStore = new AnimalStore({ comparator: 'name' });
    animalStore.parse(simpleData);

    expect(animalStore.map('name')).toEqual(['Boogie', 'Jojo', 'Monkey']);
});

test('Comparator - after add', () => {
    const animalStore = new AnimalStore({ comparator: 'name' });
    animalStore.parse(simpleData);
    animalStore.add({ name: 'Cee' });

    expect(animalStore.map('name')).toEqual([
        'Boogie',
        'Cee',
        'Jojo',
        'Monkey',
    ]);
});

test('Sort with invalid parameter', () => {
    const animalStore = new AnimalStore();
    expect(() => animalStore.sort(() => null)).toThrow(
        'Expecting a plain object for options.'
    );
});

test('virtualStore with comparator', () => {
    const animalStore = new AnimalStore();
    animalStore.parse(simpleData);

    const virtual = animalStore.virtualStore({
        comparator: 'name',
    });
    expect(virtual.map('name')).toEqual(['Boogie', 'Jojo', 'Monkey']);
});

test('allow options.params to be set', () => {
    const animalStore = new AnimalStore({ params: { foo: 'bar' } });

    expect(animalStore.params).toEqual({ foo: 'bar' });
});

test('clearing an empty store should not register a change', () => {
    const animalStore = new AnimalStore({ params: { foo: 'bar' } });

    expect(animalStore.hasSetChanges).toEqual(false);
    animalStore.clear();
    expect(animalStore.hasSetChanges).toEqual(false);
});

describe('requests', () => {
    let mock;
    beforeEach(() => {
        mock = mockAxios();
    });
    afterEach(() => {
        if (mock) {
            mock.restore();
            mock = null;
        }
    });

    test('fetch with basic properties', () => {
        const animalStore = new AnimalStore();
        mock.onAny().replyOnce(config => {
            expect(config.url).toBe('/api/animal/');
            expect(config.method).toBe('get');
            expect(config.params).toEqual({
                with: null,
                limit: 25,
                offset: null,
            });
            return [200, animalsData];
        });

        return animalStore.fetch().then(response => {
            expect(animalStore.length).toBe(2);
            expect(animalStore.map('id')).toEqual([2, 3]);
            expect(response).toEqual(animalsData);
        });
    });


    test('fetch with custom buildFetchData', () => {
        const store = new class extends Store {
            Model = Model;
            api = new BinderApi();
            static backendResourceName = 'resource';

            buildFetchData(options) {
                return { custom: 'data' };
            }
        }();

        mock.onAny().replyOnce(config => {
            expect(config.params).toEqual({
                custom: 'data'
            });

            return [200, {
                data: [],
                meta: { total_records: 0 }
            }];
        });

        return store.fetch();
    });

    test('fetch with auto-generated URL', () => {
        const personStore = new PersonStoreResourceName();
        mock.onAny().replyOnce(config => {
            expect(config.url).toBe('/person/');
            return [200, animalsData];
        });

        return personStore.fetch();
    });

    test('fetch with url as function', () => {
        const animalStore = new AnimalStoreWithUrlFunction();
        mock.onAny().replyOnce(config => {
            expect(config.url).toBe('/api/animal/1/');
            return [200, animalsData];
        });

        return animalStore.fetch();
    });

    test('fetch with camelCased relations', () => {
        const animalStore = new AnimalStore({
            relations: ['pastOwners'],
        });
        mock.onAny().replyOnce(config => {
            expect(config.params.with).toBe('past_owners');
            return [200, animalsData];
        });

        return animalStore.fetch();
    });

    test('fetch with relations', () => {
        const animalStore = new AnimalStore({
            relations: ['kind.breed'],
        });
        mock.onAny().replyOnce(config => {
            expect(config.params).toEqual({
                with: 'kind.breed',
                limit: 25,
                offset: null,
            });
            return [200, animalsWithKindBreedData];
        });

        return animalStore.fetch().then(() => {
            expect(animalStore.at(0).id).toBe(1);
            expect(animalStore.at(0).kind.id).toBe(4);
            expect(animalStore.at(0).kind.breed.id).toBe(3);
        });
    });

    test('fetch with complex nested relations', () => {
        const customerStore = new CustomerStore({
            relations: ['town.restaurants.chef'],
        });
        mock.onAny().replyOnce(config => {
            expect(config.params).toEqual({
                with: 'town.restaurants.chef',
                limit: 25,
                offset: null,
            });
            return [200, customersWithTownRestaurants];
        });

        return customerStore.fetch().then(() => {
            expect(customerStore.toJS()).toMatchSnapshot();
        });
    });

    test('fetch with unbalanced complex relations', () => {
        const customerStore = new CustomerStore({
            relations: ['town.restaurants.chef', 'town'],
        });
        mock.onAny().replyOnce(config => {
            expect(config.params).toEqual({
                with: 'town.restaurants.chef,town',
                limit: 25,
                offset: null,
            });
            return [200, customersWithTownRestaurantsUnbalanced];
        });

        return customerStore.fetch().then(() => {
            expect(customerStore.toJS()).toMatchSnapshot();
        });
    });

    test('isLoading', () => {
        const animalStore = new AnimalStore();
        expect(animalStore.isLoading).toBe(false);
        mock.onAny().replyOnce(() => [200, animalsData]);

        const promise = animalStore.fetch();
        expect(animalStore.isLoading).toBe(true);
        return promise.then(() => {
            expect(animalStore.isLoading).toBe(false);
        });
    });

    test('isLoading with failed request', () => {
        const animalStore = new AnimalStore();

        mock.onAny().replyOnce(() => [404]);

        const promise = animalStore.fetch();
        expect(animalStore.isLoading).toBe(true);
        return promise.catch(() => {
            expect(animalStore.isLoading).toBe(false);
        });
    });

    // Like axios' own adapters: reply after `ms`, or reject as soon as the request is aborted.
    function replyAfter(ms, data) {
        return config => new Promise((resolve, reject) => {
            const timer = setTimeout(() => resolve([200, data]), ms);
            config.signal.addEventListener('abort', () => {
                clearTimeout(timer);
                reject(new axios.CanceledError());
            });
        });
    }

    test('fetch superseded by cancelPreviousFetch resolves with null', async () => {
        const animalStore = new AnimalStore();
        mock.onAny().reply(config => config.params.id === 1
            ? replyAfter(50, animalsDataIdOne)(config)
            : replyAfter(10, animalsData)(config)
        );

        const p1 = animalStore.fetch();
        const p2 = animalStore.fetch({ cancelPreviousFetch: true, data: { id: 1 } });
        expect(animalStore.__pendingRequestCount).toBe(2);
        expect(animalStore.isLoading).toBe(true);

        expect(await p1).toBe(null);
        // p2 is still pending
        expect(animalStore.__pendingRequestCount).toBe(1);
        expect(animalStore.isLoading).toBe(true);
        expect(animalStore.models.length).toBe(0);

        await p2;
        expect(animalStore.__pendingRequestCount).toBe(0);
        expect(animalStore.isLoading).toBe(false);
        expect(animalStore.models.length).toBe(1);
    });

    test('fetch cancelPreviousFetch ignores a late response of the superseded fetch', async () => {
        const animalStore = new AnimalStore();
        // An adapter that ignores the abort signal and still answers the old request first.
        mock.onAny().reply(config => new Promise(resolve => {
            setTimeout(
                () => resolve([200, config.params.id === 1 ? animalsDataIdOne : animalsData]),
                config.params.id === 1 ? 50 : 10,
            );
        }));

        const p1 = animalStore.fetch();
        const p2 = animalStore.fetch({ cancelPreviousFetch: true, data: { id: 1 } });
        expect(animalStore.__pendingRequestCount).toBe(2);

        expect(await p1).toBe(null);
        expect(animalStore.__pendingRequestCount).toBe(1);
        expect(animalStore.isLoading).toBe(true);
        expect(animalStore.models.length).toBe(0);

        await p2;
        expect(animalStore.__pendingRequestCount).toBe(0);
        expect(animalStore.isLoading).toBe(false);
        expect(animalStore.models.length).toBe(1);
    });

    test('fetch cancelPreviousFetch keeps other pending requests counted', async () => {
        const animalStore = new AnimalStore();
        mock.onAny().reply(replyAfter(10, animalsDataIdOne));

        // e.g. a custom save that the app wraps itself
        let finishSave;
        const save = animalStore.wrapPendingRequestCount(new Promise(resolve => { finishSave = resolve; }));
        const p1 = animalStore.fetch();
        const p2 = animalStore.fetch({ cancelPreviousFetch: true });
        expect(animalStore.__pendingRequestCount).toBe(3);

        expect(await p1).toBe(null);
        expect(animalStore.__pendingRequestCount).toBe(2);
        await p2;
        // the save is still pending
        expect(animalStore.__pendingRequestCount).toBe(1);
        expect(animalStore.isLoading).toBe(true);

        finishSave();
        await save;
        expect(animalStore.__pendingRequestCount).toBe(0);
        expect(animalStore.isLoading).toBe(false);
    });

    test('fetch cancelled by the app\'s own cancelToken rejects and stops loading', async () => {
        const animalStore = new AnimalStore();
        const source = axios.CancelToken.source();

        mock.onAny().reply(() => new Promise(resolve => {
            setTimeout(() => resolve([200, animalsDataIdOne]), 50);
        }));
        const p = animalStore.fetch({ cancelToken: source.token });
        expect(animalStore.isLoading).toBe(true);
        source.cancel();

        const error = await p.then(() => null, e => e);
        expect(axios.isCancel(error)).toBe(true);
        expect(animalStore.__pendingRequestCount).toBe(0);
        expect(animalStore.isLoading).toBe(false);
        expect(animalStore.models.length).toBe(0);
    });

    test('fetch cancelled by the app\'s own cancelToken while another fetch is pending', async () => {
        const animalStore = new AnimalStore();
        const source = axios.CancelToken.source();

        mock.onAny().reply(() => new Promise(resolve => {
            setTimeout(() => resolve([200, animalsDataIdOne]), 50);
        }));
        const p1 = animalStore.fetch({ cancelToken: source.token });
        const p2 = animalStore.fetch();
        source.cancel();

        const error = await p1.then(() => null, e => e);
        expect(axios.isCancel(error)).toBe(true);
        expect(animalStore.__pendingRequestCount).toBe(1);
        await p2;
        expect(animalStore.__pendingRequestCount).toBe(0);
        expect(animalStore.isLoading).toBe(false);
    });
});

describe('pending request count', () => {
    let mock;
    beforeEach(() => {
        mock = mockAxios();
    });
    afterEach(() => {
        mock.restore();
    });

    // Small seeded PRNG, so a failing scenario can be reproduced from its seed.
    function prng(seed) {
        return () => {
            seed = (seed + 0x6D2B79F5) | 0;
            let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    const tick = () => new Promise(resolve => setTimeout(resolve, 1));

    /**
     * Start a random mix of requests on `target` and check after every tick (when no
     * promise callbacks are running) that the pending count equals the number of
     * requests that haven't settled yet, and that each request ends the right way:
     * - superseded by a later cancelPreviousFetch: resolves with null
     * - cancelled by the app's own cancelToken before it settled: rejects with a cancel
     * - answered with 500: rejects with that error
     * - otherwise: resolves
     */
    async function checkScenario(seed, { target, fetchData, honorsAbort }) {
        const random = prng(seed);
        const delay = () => Math.floor(random() * 15);
        mock.onAny().reply(config => new Promise((resolve, reject) => {
            const timer = setTimeout(
                () => resolve(config.params._status === 500 ? [500, {}] : [200, fetchData]),
                config.params._delay,
            );
            if (honorsAbort) {
                // Like axios' own adapters: settle as soon as the request is cancelled.
                const cancel = reason => {
                    clearTimeout(timer);
                    reject(reason);
                };
                config.signal.addEventListener('abort', () => cancel(new axios.CanceledError()));
                if (config.cancelToken) {
                    config.cancelToken.promise.then(cancel);
                }
            }
        }));

        const requests = [];
        const unsettled = () => requests.filter(r => !r.settled).length;
        const track = (request, promise) => {
            requests.push(request);
            promise.then(
                res => Object.assign(request, { settled: true, result: res }),
                err => Object.assign(request, { settled: true, error: err || new Error('rejected') }),
            );
        };

        for (let i = 0; i < 12; i++) {
            const kind = Math.floor(random() * 5);
            if (kind === 4) {
                // A request the app wraps itself, e.g. a custom save.
                const ms = delay();
                track({ kind: 'wrapped' }, target.wrapPendingRequestCount(
                    new Promise(resolve => setTimeout(() => resolve('wrapped'), ms))
                ));
            } else {
                const request = { kind: ['plain', 'cancelPrevious', 'appCancel', 'error'][kind] };
                const options = { data: { _delay: delay(), _status: kind === 3 ? 500 : 200 } };
                if (request.kind === 'cancelPrevious') {
                    options.cancelPreviousFetch = true;
                    requests
                        .filter(r => !r.settled && r.isFetch)
                        .forEach(r => { r.superseded = true; });
                }
                if (request.kind === 'appCancel') {
                    const source = axios.CancelToken.source();
                    options.cancelToken = source.token;
                    setTimeout(() => {
                        request.cancelledWhilePending = !request.settled;
                        source.cancel();
                    }, delay());
                }
                request.isFetch = true;
                track(request, target.fetch(options));
            }
            expect(target.__pendingRequestCount).toBe(unsettled());

            for (let j = Math.floor(random() * 4); j > 0; j--) {
                await tick();
                expect(target.__pendingRequestCount).toBe(unsettled());
            }
        }
        while (unsettled() > 0) {
            await tick();
            expect(target.__pendingRequestCount).toBe(unsettled());
        }
        expect(target.__pendingRequestCount).toBe(0);
        expect(target.isLoading).toBe(false);

        for (const r of requests) {
            const where = `seed ${seed}, ${r.kind} request #${requests.indexOf(r)}`;
            if (r.superseded) {
                expect([where, r.error, r.result]).toEqual([where, undefined, null]);
            } else if (r.cancelledWhilePending) {
                // Without cancel handling in the adapter, axios still rejects once the response is in.
                expect([where, axios.isCancel(r.error)]).toEqual([where, true]);
            } else if (r.kind === 'error') {
                expect([where, r.error && r.error.response && r.error.response.status]).toEqual([where, 500]);
            } else {
                expect([where, r.error]).toEqual([where, undefined]);
                expect([where, r.result === null]).toEqual([where, false]);
            }
        }
    }

    const seeds = Array.from({ length: 25 }, (_, i) => i + 1);

    test.each(seeds)('store, adapter that handles aborts, seed %i', seed =>
        checkScenario(seed, { target: new AnimalStore(), fetchData: animalsData, honorsAbort: true })
    );

    test.each(seeds)('store, adapter that ignores aborts, seed %i', seed =>
        checkScenario(seed, { target: new AnimalStore(), fetchData: animalsData, honorsAbort: false })
    );

    test.each(seeds)('model, adapter that handles aborts, seed %i', seed =>
        checkScenario(seed, { target: new Animal({ id: 2 }), fetchData: { data: { id: 2, name: 'Rova' } }, honorsAbort: true })
    );

    test.each(seeds)('model, adapter that ignores aborts, seed %i', seed =>
        checkScenario(seed, { target: new Animal({ id: 2 }), fetchData: { data: { id: 2, name: 'Rova' } }, honorsAbort: false })
    );
});

describe('Pagination', () => {
    let mock;
    beforeEach(() => {
        mock = mockAxios();
    });
    afterEach(() => {
        if (mock) {
            mock.restore();
            mock = null;
        }
    });

    test('without limit', () => {
        const animalStore = new AnimalStore({
            limit: null,
        });

        expect(animalStore.totalPages).toBe(0);
    });

    test('set invalid limit', () => {
        const animalStore = new AnimalStore();

        expect(() => animalStore.setLimit('a')).toThrow(
            'Page limit should be a number or falsy value.'
        );

        expect(animalStore.totalPages).toBe(0);
    });

    test('with four pages on first page', () => {
        mock.onAny().replyOnce(config => {
            expect(config.params).toEqual({
                with: null,
                limit: 3,
                offset: null,
            });
            return [200, pagination1Data];
        });

        const animalStore = new AnimalStore({
            limit: 3,
        });

        expect(animalStore.totalPages).toBe(0);
        expect(animalStore.currentPage).toBe(1);
        expect(animalStore.hasNextPage).toBe(false);
        expect(animalStore.hasPreviousPage).toBe(false);

        return animalStore.fetch().then(() => {
            expect(animalStore.totalPages).toBe(4);
            expect(animalStore.currentPage).toBe(1);
            expect(animalStore.hasNextPage).toBe(true);
            expect(animalStore.hasPreviousPage).toBe(false);
        });
    });

    test('getNextPage - with four pages to second page', () => {
        mock.onAny().replyOnce(() => {
            return [200, pagination1Data];
        });

        const animalStore = new AnimalStore({
            limit: 3,
        });

        return animalStore
            .fetch()
            .then(() => {
                mock.onAny().replyOnce(config => {
                    expect(config.params).toEqual({
                        with: null,
                        limit: 3,
                        offset: 3,
                    });
                    return [200, pagination2Data];
                });

                return animalStore.getNextPage();
            })
            .then(() => {
                expect(animalStore.map('id')).toEqual([4, 5, 6]);
                expect(animalStore.currentPage).toBe(2);
                expect(animalStore.hasPreviousPage).toBe(true);
                expect(animalStore.hasNextPage).toBe(true);
            });
    });

    test('getNextPage - with four pages to fourth page', () => {
        mock.onAny().replyOnce(() => {
            return [200, pagination1Data];
        });

        const animalStore = new AnimalStore({
            limit: 3,
        });

        return animalStore
            .fetch()
            .then(() => {
                mock.onAny().replyOnce(() => {
                    return [200, pagination2Data];
                });

                return animalStore.getNextPage();
            })
            .then(() => {
                mock.onAny().replyOnce(() => {
                    return [200, pagination3Data];
                });

                return animalStore.getNextPage();
            })
            .then(() => {
                mock.onAny().replyOnce(() => {
                    return [200, pagination4Data];
                });

                return animalStore.getNextPage();
            })
            .then(() => {
                expect(animalStore.currentPage).toBe(4);
                expect(animalStore.hasPreviousPage).toBe(true);
                expect(animalStore.hasNextPage).toBe(false);
            });
    });

    test('getPreviousPage', () => {
        mock.onAny().replyOnce(() => {
            return [200, pagination1Data];
        });

        const animalStore = new AnimalStore({
            limit: 3,
        });

        return animalStore
            .fetch()
            .then(() => {
                mock.onAny().replyOnce(() => {
                    return [200, pagination2Data];
                });

                return animalStore.getNextPage();
            })
            .then(() => {
                mock.onAny().replyOnce(() => {
                    return [200, pagination1Data];
                });

                return animalStore.getPreviousPage();
            })
            .then(() => {
                expect(animalStore.map('id')).toEqual([1, 2, 3]);
                expect(animalStore.currentPage).toBe(1);
                expect(animalStore.hasPreviousPage).toBe(false);
            });
    });

    test('getPreviousPage - without page', () => {
        const animalStore = new AnimalStore();

        expect(() => animalStore.getPreviousPage()).toThrow(
            'There is no previous page.'
        );
    });

    test('getNextPage - without page', () => {
        const animalStore = new AnimalStore();

        expect(() => animalStore.getNextPage()).toThrow(
            'There is no next page.'
        );
    });

    test('setPage with fetch', () => {
        mock.onAny().replyOnce(() => {
            return [200, pagination1Data];
        });

        const animalStore = new AnimalStore({
            limit: 3,
        });

        return animalStore
            .fetch()
            .then(() => {
                mock.onAny().replyOnce(() => {
                    return [200, pagination3Data];
                });

                return animalStore.setPage(3);
            })
            .then(() => {
                expect(animalStore.map('id')).toEqual([7, 8, 9]);
                expect(animalStore.currentPage).toBe(3);
                expect(animalStore.hasPreviousPage).toBe(true);
                expect(animalStore.hasNextPage).toBe(true);
            });
    });

    test('setPage with invalid page', () => {
        const animalStore = new AnimalStore();

        expect(() => animalStore.setPage('')).toThrow(
            'Page should be a number above 1.'
        );
    });

    test('setPage with zero number', () => {
        const animalStore = new AnimalStore();

        expect(() => animalStore.setPage(0)).toThrow(
            'Page should be a number above 1.'
        );
    });

    test('setPage with not existent page', () => {
        mock.onAny().replyOnce(() => {
            return [200, pagination1Data];
        });

        const animalStore = new AnimalStore({
            limit: 3,
        });

        return animalStore.fetch().then(() => {
            expect(() => animalStore.setPage(5, { fetch: false })).toThrow(
                'Page should be between 1 and 4.'
            );
        });
    });

    test('setPage to 1 with no results', () => {
        mock.onAny().replyOnce(() => {
            return [200, pagination0Data];
        });

        const animalStore = new AnimalStore();

        return animalStore.fetch().then(() => {
            expect(animalStore.length).toBe(0);
            animalStore.setPage(1, { fetch: false });
            expect(animalStore.currentPage).toBe(1);
        });
    });

    test('setPage without fetch', () => {
        mock.onAny().replyOnce(() => {
            return [200, pagination1Data];
        });

        const animalStore = new AnimalStore({
            limit: 3,
        });

        return animalStore
            .fetch()
            .then(() => {
                return animalStore.setPage(3, { fetch: false });
            })
            .then(() => {
                expect(animalStore.map('id')).toEqual([1, 2, 3]);
            });
    });
});
