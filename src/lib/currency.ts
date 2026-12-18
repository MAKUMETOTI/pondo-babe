import type { CurrenciesConfig, Currency } from '@payloadcms/plugin-ecommerce/types'

/** South African rand. Amounts are stored in cents, like every currency in the ecommerce plugin. */
export const ZAR: Currency = {
  code: 'ZAR',
  decimals: 2,
  label: 'South African Rand',
  symbol: 'R',
}

export const currenciesConfig: CurrenciesConfig = {
  defaultCurrency: 'ZAR',
  supportedCurrencies: [ZAR],
}
