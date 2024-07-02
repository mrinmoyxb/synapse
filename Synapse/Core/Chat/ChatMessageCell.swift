//
//  ChatMessageCell.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 02/07/24.
//

import SwiftUI

struct ChatMessageCell: View {
    let isFromCurrentUser: Bool
    
    var body: some View {
        HStack{
            // sender
            if isFromCurrentUser{
                Spacer()
                
                Text("This is just a test message for now")
                    .font(.subheadline)
                    .padding(12)
                    .background(Color(.systemBlue))
                    .foregroundColor(.white)
                    .clipShape(Capsule())
            }
            else{
                // message from friend
                HStack(alignment: .bottom, spacing: 8){
                    CircularProfileImageView(user: User.MOCK_USER, size: .xxSmall)
                    
                    Text("Bazinga!!!")
                        .font(.subheadline)
                        .padding(12)
                        .background(Color(.systemGray5))
                        .foregroundColor(Color(.black))
                        .clipShape(Capsule())
                    
                    Spacer()
                }
            }
        }.padding(.horizontal, 8)
    }
}

#Preview {
    ChatMessageCell(isFromCurrentUser: false)
}
