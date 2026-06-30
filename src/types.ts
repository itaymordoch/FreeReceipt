export type PaymentMethod = 'cash' | 'cc' | 'bit' | 'check' | 'wire'

export interface LineItem {
  description: string
  qty: number
  price: number
}

export interface Recipient {
  name: string
  address: string
  phone: string
}

export interface Receipt {
  id?: number
  receiptNumber: number
  dateOfIssue: string
  dateOfPayment: string
  dateOfService: string
  recipient: Recipient
  items: LineItem[]
  totalPrice: number
  paymentMethod: PaymentMethod
  checkNumber?: string
  createdAt: number
}

export interface CommonItem {
  name: string
  price?: number
}

export interface Settings {
  businessName: string
  businessLogo: string
  businessPhone: string
  businessAddress: string
  businessGovNumber: string
  signatureDataUrl: string
  nextReceiptNumber: number
  commonItems: CommonItem[]
}
