//
//  LoginView.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 29/06/24.
//

import SwiftUI

struct LoginView: View {
    
    @State private var username: String = ""
    @State private var password: String = ""
    var body: some View {
        NavigationStack{
            VStack{
                // logo
                Circle()
                    .frame(width: 150, height: 150)
                
                // text fields
                VStack{
                    TextField("Enter your email", text: $username)
                    SecureField("Enter your password", text: $password)
                }
                // forgot password
                Button{
                    print("Forgot Password")
                }label:{
                    Text("Forgot password")
                        .font(.footnote)
                        .fontWeight(.semibold)
                        .foregroundColor(.blue)
                        .padding(.trailing)
                        .padding(.top, 20)
                }.frame(maxWidth: .infinity, alignment: .trailing)
                
                // login button
                Button{
                    
                }label:{
                    Text("Login")
                }
                
                // sign in with google
                HStack{
                    Rectangle()
                        .frame(width: (UIScreen.main.bounds.width/2)-40, height: 0.5)
                    
                    Text("OR")
                        .fontWeight(.semibold)
                        .font(.footnote)
                    
                    Rectangle()
                        .frame(width: (UIScreen.main.bounds.width/2)-40, height: 0.5)
                }.foregroundColor(.gray)
                
                // Login with facebook/ google
                HStack{
                    Circle()
                        .frame(width: 20, height: 20)
                    
                    Text("Continue with Facebook")
                        .font(.footnote)
                        .fontWeight(.semibold)
                        .foregroundColor(Color(.systemBlue))
                }.padding(.top, 8)
                Spacer()
                
                Divider()
                // Sign up
                NavigationLink{
                    Text("Sign up view")
                }label:{
                    HStack(spacing: 3){
                        Text("Don't have an account?")
                        
                        Text("Sign Up")
                            .fontWeight(.semibold)
                    }.font(.footnote)
                }
            }
        }
    }
}

#Preview {
    LoginView()
}
