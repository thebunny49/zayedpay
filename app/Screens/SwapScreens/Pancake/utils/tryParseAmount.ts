import { ChainId,Currency, CurrencyAmount, ETHER, Token, TokenAmount, 
  Trade,WETH,Pair,Percent,currencyEquals } from '@pancakeswap/sdk'
  import { parseUnits } from '@ethersproject/units'

function isTokenCurrency(currency?: Currency): currency is Token {
  return Boolean(currency && (currency as any).address)
}
export function tryParseAmount(value?: string, currency?: Currency): CurrencyAmount | undefined {
    if (!value || !currency) {
      return undefined
    }
    try {
      const typedValueParsed = parseUnits(value, currency.decimals).toString()
      if (typedValueParsed !== '0') {
        return isTokenCurrency(currency)
          ? new TokenAmount(currency, typedValueParsed)
          : CurrencyAmount.ether(typedValueParsed)
      }
    } catch (error) {
      // should fail if the user specifies too many decimal places of precision (or maybe exceed max uint?)
      console.debug(`Failed to parse input amount: "${value}"`, error)
    }
    // necessary for all paths to return a value
    return undefined
  }