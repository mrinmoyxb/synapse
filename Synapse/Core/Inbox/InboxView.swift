//
//  InboxView.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 01/07/24.
//

import SwiftUI

struct InboxView: View {
    
    @State private var showNewMessageView: Bool = false
    @State private var user = User.MOCK_USER
    
    var body: some View {
        NavigationStack{
            
            ScrollView{
                // active users
                ActiveNow()
                
                // messages
                List{
                    ForEach(0...5, id: \.self){message in
                        InboxRowView()
                    }
                }
                .listStyle(PlainListStyle())
                .frame(height: UIScreen.main.bounds.height - 129)
                
            }
            .navigationDestination(for: User.self, destination: { user in
                ProfileView(user: user)
            })
            //new message screen
            .fullScreenCover(isPresented: $showNewMessageView, content: {
                NewMessageView()
            })
            
            
            .toolbar{
                // navigation bar
                ToolbarItem(placement: .navigationBarLeading){
                    HStack{
                        NavigationLink(value: user){
                            Image(user.profileImageUrl ?? "")
                                .resizable()
                                .scaledToFit()
                                .frame(width: 32, height: 32)
                                .background(Color(.systemGray4))
                                .clipShape(/*@START_MENU_TOKEN@*/Circle()/*@END_MENU_TOKEN@*/)
                        }
                        Text("Chats")
                            .font(.title)
                            .fontWeight(.semibold)
                    }
                }
                
                ToolbarItem(placement: .navigationBarTrailing){
                    Button{
                        showNewMessageView.toggle()
                    }label:{
                        Image(systemName: "square.and.pencil.circle.fill")
                            .resizable()
                            .frame(width: 32, height: 32)
                            .foregroundStyle(.black, Color(.systemGray5))
                    }
                    
                }
            }
        }
    }
}

#Preview {
    InboxView()
}
