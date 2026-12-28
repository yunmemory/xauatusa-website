/**
 * Which greeting the home page opens with. It changes by itself, on the visitor's own calendar:
 *   until January 15, 2027        the New Year card
 *   January 16 – February 20      the Spring Festival card (New Year's Day is February 6, the Lantern Festival February 20)
 *   from February 21              the gate at daybreak, as on any other day
 */
const SPRING = new Date(2027, 0, 16)
const OVER = new Date(2027, 1, 21)

export function greeting(now = new Date()): 'newyear' | 'spring' | null {
  return now < SPRING ? 'newyear' : now < OVER ? 'spring' : null
}
