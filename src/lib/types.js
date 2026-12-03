/**
 * @typedef {'expense' | 'income'} TransactionType
 */

/**
 * @typedef {Object} Transaction
 * @property {string} id
 * @property {TransactionType} type
 * @property {number} amount Kuruş cinsinden tam sayı (124950 = ₺1.249,50)
 * @property {string} categoryId
 * @property {string} date Yerel tarih: YYYY-MM-DD
 * @property {string} note
 * @property {string} createdAt ISO tarih
 * @property {string} updatedAt ISO tarih
 */

/**
 * @typedef {Object} Category
 * @property {string} id
 * @property {string} name
 * @property {string} icon Lucide ikon adı
 * @property {string} color Hex renk
 * @property {TransactionType} type
 * @property {boolean} isSystem
 */

/**
 * @typedef {Object} Budget
 * @property {string} id
 * @property {string} categoryId
 * @property {number} limit Kuruş cinsinden aylık limit
 */

/**
 * @typedef {Object} Settings
 * @property {string} displayName
 * @property {'TRY' | 'USD' | 'EUR'} currency
 * @property {string} locale
 */

/**
 * @typedef {Object} AppState
 * @property {1} version
 * @property {Transaction[]} transactions
 * @property {Category[]} categories
 * @property {Budget[]} budgets
 * @property {Settings} settings
 * @property {string} seededAt
 */

export {};
