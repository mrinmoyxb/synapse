//
//  InboxRowView.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 01/07/24.
//

import SwiftUI

struct InboxRowView: View {
    var body: some View {
        
        HStack(alignment: .top, spacing: 12){
            CircularProfileImageView(user: User.MOCK_USER, size: .medium)
            
            VStack(alignment: .leading){
                Text("Linus")
                    .font(.subheadline)
                    .fontWeight(.semibold)
                
                Text("Working on new Kernel, should be on prodcution by next")
                    .font(.subheadline)
                    .foregroundColor(.gray)
                    .lineLimit(2)
                    .frame(maxWidth: UIScreen.main.bounds.width - 100, alignment: .leading)
            }
            
            HStack{
                Text("Yesterday")
                
                Image(systemName: "chevron.right")
            }
            .font(.footnote)
            .foregroundColor(.gray)
            
        }.frame(height: 72)
    }
}

#Preview {
    InboxRowView()
}
