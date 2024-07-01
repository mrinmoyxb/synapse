//
//  InboxView.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 01/07/24.
//

import SwiftUI

struct InboxView: View {
    var body: some View {
        NavigationStack{
            ScrollView{
                
            }.toolbar{
                ToolbarItem(placement: .navigationBarLeading){
                    HStack{
                        Image(systemName: "person.circle.fill")
                        
                        Text("Chats")
                            .font(.title)
                            .fontWeight(.semibold)
                    }
                }
                
                ToolbarItem(placement: .navigationBarTrailing){
                    Button{
                        print("Done")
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
