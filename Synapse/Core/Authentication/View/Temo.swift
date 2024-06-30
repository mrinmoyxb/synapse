//
//  Temo.swift
//  Synapse
//
//  Created by Mrinmoy Borah on 30/06/24.
//

import SwiftUI

struct Temo: View {
    
    @ObservedObject var demo: Demo = Demo()
    @State var fontColor: Bool = false
    var body: some View {
        
        VStack {
            HStack{
                Spacer()
                Text("+")
                    .font(.system(size: 90))
                    .foregroundColor(.black)
                    .onTapGesture {
                        demo.increment()
                    }
                Spacer()
                Text("\(demo.value)")
                    .fontWeight(/*@START_MENU_TOKEN@*/.bold/*@END_MENU_TOKEN@*/)
                    .foregroundColor(fontColor ? .blue : .black)
                    .font(.system(size: 50))
                Spacer()
                Text("-")
                    .font(.system(size: 90))
                    .foregroundColor(.black)
                    .onTapGesture{
                        demo.decrement()
                    }
            Spacer()
            }
            ToggleDemo(isOn: $fontColor)
        }.padding(.all)
        
    }
}

struct ToggleDemo: View{
    
    @Binding var isOn: Bool
    var body: some View{
        VStack{
            Toggle("Toggle", isOn: $isOn)
        }
    }
}

#Preview {
    Temo()
}

class Demo: ObservableObject{
    @Published var value: Int = 0
    
    func increment(){
        value += 1
    }
    
    func decrement(){
        if(value>0){
            value -= 1
        }
        else{
            value = 0
        }
    }
}
