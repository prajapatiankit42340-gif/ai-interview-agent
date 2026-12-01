const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// In-memory collections storage
const memoryStore = {
  users: [],
  resumes: [],
  interviews: [],
  interviewreports: []
};

// Helper to create valid Mongo-like ObjectId
const newId = () => new mongoose.Types.ObjectId();

// Matcher function supporting basic MongoDB queries
const matchesQuery = (doc, query) => {
  if (!query || Object.keys(query).length === 0) return true;

  for (const [key, value] of Object.entries(query)) {
    if (key === '_id') {
      const docIdStr = doc._id ? doc._id.toString() : '';
      const queryIdStr = value ? (value._id ? value._id.toString() : value.toString()) : '';
      if (docIdStr !== queryIdStr) return false;
    } else if (key === 'userId') {
      const docUid = doc.userId ? doc.userId.toString() : '';
      const queryUid = value ? (value._id ? value._id.toString() : value.toString()) : '';
      if (docUid !== queryUid) return false;
    } else if (key === 'interviewId') {
      const docIid = doc.interviewId ? doc.interviewId.toString() : '';
      const queryIid = value ? (value._id ? value._id.toString() : value.toString()) : '';
      if (docIid !== queryIid) return false;
    } else if (doc[key] !== value) {
      return false;
    }
  }
  return true;
};

// Helper to wrap a plain doc with Mongoose-like methods (save, matchPassword)
const wrapDoc = (doc, collectionName) => {
  if (!doc) return null;

  const instance = { ...doc };

  // Attach matchPassword for User
  if (collectionName === 'users') {
    instance.matchPassword = async function (enteredPassword) {
      return await bcrypt.compare(enteredPassword, this.password);
    };
  }

  // Attach save method
  instance.save = async function () {
    const list = memoryStore[collectionName];
    const idx = list.findIndex(d => d._id.toString() === this._id.toString());
    if (idx !== -1) {
      list[idx] = { ...this };
    } else {
      list.push({ ...this });
    }
    return this;
  };

  return instance;
};

// Query Builder supporting .select(), .sort(), .populate()
class MemoryQuery {
  constructor(collectionName, query, isSingle = false) {
    this.collectionName = collectionName;
    this.query = query;
    this.isSingle = isSingle;
    this._selectFields = null;
    this._sortFields = null;
    this._populateField = null;
  }

  select(fields) {
    this._selectFields = fields;
    return this;
  }

  sort(sortObj) {
    this._sortFields = sortObj;
    return this;
  }

  populate(field, select) {
    this._populateField = { field, select };
    return this;
  }

  async execute() {
    let items = memoryStore[this.collectionName].filter(d => matchesQuery(d, this.query));

    // Handle sort
    if (this._sortFields) {
      const [sortKey, sortDir] = Object.entries(this._sortFields)[0] || [];
      if (sortKey) {
        items.sort((a, b) => {
          const valA = a[sortKey];
          const valB = b[sortKey];
          if (sortDir === -1) {
            return valA < valB ? 1 : valA > valB ? -1 : 0;
          }
          return valA > valB ? 1 : valA < valB ? -1 : 0;
        });
      }
    }

    if (this.isSingle) {
      const raw = items[0] || null;
      if (!raw) return null;
      let doc = wrapDoc(raw, this.collectionName);

      // Handle populate
      if (this._populateField && doc[this._populateField.field]) {
        const targetId = doc[this._populateField.field];
        const targetResume = memoryStore.resumes.find(r => r._id.toString() === targetId.toString());
        if (targetResume) {
          doc[this._populateField.field] = { ...targetResume };
        }
      }
      return doc;
    }

    // Map all wrapped
    let wrapped = items.map(d => wrapDoc(d, this.collectionName));

    if (this._populateField) {
      wrapped.forEach(doc => {
        if (doc[this._populateField.field]) {
          const targetId = doc[this._populateField.field];
          const targetResume = memoryStore.resumes.find(r => r._id.toString() === targetId.toString());
          if (targetResume) {
            doc[this._populateField.field] = { ...targetResume };
          }
        }
      });
    }

    return wrapped;
  }

  then(resolve, reject) {
    return this.execute().then(resolve, reject);
  }
}

// Memory Model Factory
const createMemoryModel = (collectionName, realModel) => {
  return {
    async create(data) {
      const doc = {
        _id: newId(),
        ...data,
        createdAt: data.createdAt || new Date()
      };

      if (collectionName === 'users') {
        const salt = await bcrypt.genSalt(10);
        doc.password = await bcrypt.hash(doc.password, salt);
      }

      memoryStore[collectionName].push(doc);
      return wrapDoc(doc, collectionName);
    },

    find(query = {}) {
      return new MemoryQuery(collectionName, query, false);
    },

    findOne(query = {}) {
      return new MemoryQuery(collectionName, query, true);
    },

    findById(id) {
      return new MemoryQuery(collectionName, { _id: id }, true);
    },

    async findOneAndDelete(query) {
      const idx = memoryStore[collectionName].findIndex(d => matchesQuery(d, query));
      if (idx !== -1) {
        const deleted = memoryStore[collectionName].splice(idx, 1)[0];
        return wrapDoc(deleted, collectionName);
      }
      return null;
    }
  };
};

module.exports = {
  createMemoryModel,
  memoryStore
};
