import handler from '../../../server/stripe-webhook';

// la firma di Stripe si verifica sul corpo grezzo: niente lettura automatica
export const config = { api: { bodyParser: false } };

export default handler;
