import { formatPesewas } from '../shared/utils/format-pesewas';

const plural = (count: number, singular: string, pluralForm: string) =>
  `${count} ${count === 1 ? singular : pluralForm}`;

export const announcementMessages = {
  cart: (itemCount: number, subtotalPesewas: number) =>
    `Cart: ${plural(itemCount, 'item', 'items')}, subtotal ${formatPesewas(subtotalPesewas) ?? ''}.`,
  newOrder: (reference: string, customerName: string) =>
    `New order ${reference} from ${customerName}.`,
  unopenedOrders: (count: number) => `${plural(count, 'order', 'orders')} not opened yet.`,
  orderStatus: (reference: string, status: string) => `Order ${reference} is now ${status}.`,
  orderPayment: (reference: string, paymentStatus: string) =>
    `Order ${reference} payment is now ${paymentStatus}.`,
  resultCount: (count: number) => `${plural(count, 'result', 'results')}.`,
  loadMore: (loadedCount: number, shownCount: number, totalCount: number) =>
    `${loadedCount} more products loaded. Showing ${shownCount} of ${totalCount}.`,
  loading: () => 'Loading.',
  loaded: () => 'Loaded.',
  undoAvailable: () => 'Undo available.',
  resendCountdown: (seconds: number) =>
    `You can ask for a new code in ${plural(seconds, 'second', 'seconds')}.`,
  resendReady: () => 'You can ask for a new code now.',
  saved: () => 'Saved.',
  saveFailed: () => 'Could not save. Your changes are kept.',
  stockConflict: () => 'Some items in your cart are no longer available in the quantity you chose.',
};
