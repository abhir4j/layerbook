export const endpoint=process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || ''
export const publicKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || ''
export const connected=Boolean(endpoint && publicKey)
export const bucket='layerbook'
