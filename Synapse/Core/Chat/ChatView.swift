//
//  ChatView.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 02/07/24.
//

import SwiftUI

struct ChatView: View {
    
    @State private var messageText: String = ""
    var body: some View {
        VStack{
            ScrollView{
                
                //header
                CircularProfileImageView(user: User.MOCK_USER, size: .xlarge)
                
                VStack(spacing: 4){
                    Text("Sheldon Cooper")
                        .font(.title3)
                        .fontWeight(.semibold)
                    
                    Text("Synapse")
                        .font(.footnote)
                        .foregroundColor(.gray)
                }
                
                //messages
                ForEach(0...10, id: \.self){ message in
                    ChatMessageCell(isFromCurrentUser: Bool.random())
                    
                }
            }
            
            //message input
            Spacer()
            
            ZStack(alignment: .trailing){
                TextField("Message...", text: $messageText)
                    .padding(12)
                    .padding(.trailing, 48)
                    .background(Color(.systemGroupedBackground))
                    .clipShape(Capsule())
                    .font(.subheadline)
                
                Button{
                    print("Send message")
                }label:{
                    Text("Send")
                        .fontWeight(.semibold)
                }.padding(.horizontal)
                
            }.padding()
        }
    }
}

#Preview {
    ChatView()
}
