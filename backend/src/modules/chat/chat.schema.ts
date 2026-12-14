import { Type } from "@sinclair/typebox"

export const SendMessagePayloadSchema = Type.Object(
    {
        content: Type.String({
            minLength: 1,
            maxLength: 2000
        }),
    },
    {
        additionalProperties: false
    }
);

export const SendMessageSchema = Type.Object(
    {
        type: Type.Literal("SEND_MESSAGE"),
        payload: SendMessagePayloadSchema,
    },
    {
        additionalProperties: false
    }
);