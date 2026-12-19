export declare const SendMessagePayloadSchema: import("@sinclair/typebox").TObject<{
    content: import("@sinclair/typebox").TString;
}>;
export declare const SendMessageSchema: import("@sinclair/typebox").TObject<{
    type: import("@sinclair/typebox").TLiteral<"SEND_MESSAGE">;
    payload: import("@sinclair/typebox").TObject<{
        content: import("@sinclair/typebox").TString;
    }>;
}>;
