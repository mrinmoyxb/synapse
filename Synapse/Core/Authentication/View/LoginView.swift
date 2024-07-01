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
                Spacer()
                
                // logo
                Circle()
                    .frame(width: 150, height: 150)
                    .padding(.all)
                
                // text fields
                VStack(spacing: 10){
                    TextField("Enter your email", text: $username)
                        .font(.subheadline)
                        .padding(12)
                        .background(Color(.systemGray6))
                        .cornerRadius(10)
                        .padding(.horizontal, 24)
                    
                    SecureField("Enter your password", text: $password)
                        .font(.subheadline)
                        .padding(12)
                        .background(Color(.systemGray6))
                        .cornerRadius(10)
                        .padding(.horizontal, 24)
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
                    print("Login")
                }label:{
                    Text("Login")
                        .font(.subheadline)
                        .foregroundColor(.white)
                        .fontWeight(.semibold)
                        .frame(width: 360, height: 44)
                        .background(Color(.systemBlue))
                        .cornerRadius(10)
                }.padding(.vertical)
                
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
                
                // Sign up link
                NavigationLink{
                    SignInView()
                        .navigationBarBackButtonHidden()
                }label:{
                    HStack(spacing: 3){
                        Text("Don't have an account?")
                        
                        Text("Sign Up")
                            .fontWeight(.semibold)
                    }.font(.footnote)
                }.padding(.vertical)
            }
        }
    }
}

#Preview {
    LoginView()
}
