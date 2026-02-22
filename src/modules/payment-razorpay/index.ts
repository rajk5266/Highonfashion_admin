import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import RazorpayPaymentService from "./service"

export default ModuleProvider(Modules.PAYMENT, {
    services: [RazorpayPaymentService],
})
