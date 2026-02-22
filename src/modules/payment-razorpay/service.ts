import {
    AbstractPaymentProvider,
    PaymentSessionStatus
} from "@medusajs/framework/utils"
import {
    Logger,
    ProviderWebhookPayload,
    WebhookActionResult
} from "@medusajs/framework/types"
import {
    InitiatePaymentInput,
    InitiatePaymentOutput,
    AuthorizePaymentInput,
    AuthorizePaymentOutput,
    CancelPaymentInput,
    CancelPaymentOutput,
    CapturePaymentInput,
    CapturePaymentOutput,
    DeletePaymentInput,
    DeletePaymentOutput,
    GetPaymentStatusInput,
    GetPaymentStatusOutput,
    RefundPaymentInput,
    RefundPaymentOutput,
    RetrievePaymentInput,
    RetrievePaymentOutput,
    UpdatePaymentInput,
    UpdatePaymentOutput
} from "@medusajs/types"
import Razorpay from "razorpay"

type RazorpayOptions = {
    key_id: string
    key_secret: string
    account?: string
}

export default class RazorpayPaymentService extends AbstractPaymentProvider<RazorpayOptions> {
    static identifier = "razorpay"
    protected razorpay_: Razorpay
    protected logger_: Logger

    constructor(container: { logger: Logger }, options: RazorpayOptions) {
        super(container, options)
        this.logger_ = container.logger
        this.razorpay_ = new Razorpay({
            key_id: options.key_id,
            key_secret: options.key_secret,
            headers: options.account ? { "X-Razorpay-Account": options.account } : undefined
        })
    }

    async initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
        const { amount, currency_code, context } = input

        // safe cast amount
        const amountInt = Math.round(Number(amount))

        try {
            const order = await this.razorpay_.orders.create({
                amount: amountInt,
                currency: currency_code.toUpperCase(),
                notes: {
                    medusa_context_id: (context as any)?.id || "unknown"
                }
            })

            return {
                id: order.id,
                data: {
                    id: order.id,
                    amount: order.amount,
                    currency: order.currency,
                    status: order.status
                }
            }
        } catch (e: any) {
            throw this.buildError("An error occurred in initiatePayment", e)
        }
    }

    async authorizePayment(input: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
        const data = input.data || {}
        const paymentId = data.payment_id as string
        const orderId = data.id as string
        const signature = data.signature as string

        if (!paymentId || !signature) {
            return {
                status: PaymentSessionStatus.PENDING,
                data: data
            }
        }

        const crypto = require("crypto")
        const generated_signature = crypto.createHmac('sha256', this.config.key_secret)
            .update(orderId + "|" + paymentId)
            .digest('hex')

        if (generated_signature === signature) {
            return {
                status: PaymentSessionStatus.AUTHORIZED,
                data: {
                    ...data,
                    payment_id: paymentId,
                    signature: signature
                }
            }
        } else {
            return {
                status: PaymentSessionStatus.ERROR,
                data: data
            }
        }
    }

    async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> {
        return { data: input.data || {} }
    }

    async capturePayment(input: CapturePaymentInput): Promise<CapturePaymentOutput> {
        const data = input.data || {}
        const paymentId = data.payment_id as string
        // @ts-ignore - amount might be string or number or BigNumber
        const amount = Number(input.amount)
        const currency = data.currency as string

        try {
            const payment = await this.razorpay_.payments.capture(paymentId, amount, currency)
            return {
                data: {
                    ...data,
                    status: "captured",
                    capture_id: payment.id
                }
            }
        } catch (e: any) {
            throw this.buildError("An error occurred in capturePayment", e)
        }
    }

    async deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> {
        return { data: input.data || {} }
    }

    async getPaymentStatus(input: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
        const data = input.data || {}
        const orderId = data.id as string
        try {
            const order = await this.razorpay_.orders.fetch(orderId)
            if (order.status === 'paid') return { status: PaymentSessionStatus.AUTHORIZED }
            if (order.status === 'attempted') return { status: PaymentSessionStatus.PENDING }
            return { status: PaymentSessionStatus.PENDING }
        } catch (e) {
            return { status: PaymentSessionStatus.ERROR }
        }
    }

    async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentOutput> {
        const data = input.data || {}
        const paymentId = data.payment_id as string
        try {
            const refund = await this.razorpay_.payments.refund(paymentId, {
                amount: Math.round(Number(input.amount))
            })
            return {
                data: {
                    ...data,
                    refund_id: refund.id
                }
            }
        } catch (e: any) {
            throw this.buildError("An error occurred in refundPayment", e)
        }
    }

    async retrievePayment(input: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
        const data = input.data || {}
        const orderId = data.id as string
        try {
            const order = await this.razorpay_.orders.fetch(orderId)
            return {
                // @ts-ignore
                id: order.id,
                // @ts-ignore
                amount: order.amount,
                // @ts-ignore
                currency: order.currency,
                // @ts-ignore
                status: order.status,
                data: {
                    ...data,
                    ...order
                }
            }
        } catch (e: any) {
            throw this.buildError("An error occurred in retrievePayment", e)
        }
    }

    async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
        // Re-initiate for update to create new order
        return this.initiatePayment(input as any)
    }

    async getWebhookActionAndData(payload: ProviderWebhookPayload["payload"]): Promise<WebhookActionResult> {
        return {
            action: "not_supported",
            data: {
                session_id: "unknown",
                amount: 0
            }
        }
    }

    protected buildError(message: string, e: any): Error {
        return new Error(`${message}: ${e.message || e.code || "unknown"}`)
    }
}
