import { Card , CardTitle , CardContent , CardHeader , CardDescription  } from "@/components/ui/card"
import {  FieldGroup , FieldLabel } from "@/components/ui/field"
import { UserLock } from "lucide-react"
import { Input } from "@/components/ui/input" 
import  { ModeToggle } from "@/components/web/mode-toggle"


function Auth() {
  return (
    <div className=" relative flex min-h-screen items-center justify-center bg-background w-full">
      <Card className="max-w-md w-full">
        <CardHeader>
            <UserLock className="mx-auto size-10" />
          <CardTitle className="text-2xl font-bold text-center mb-4">Save Portal</CardTitle>
          <CardDescription className="text-center mb-4">
            Please enter your credentials to access the application.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <FieldGroup>
                <FieldLabel htmlFor="username">Username</FieldLabel>
                <Input id="username" placeholder="Enter your username" />
            
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input id="password" type="password" placeholder="Enter your password" />
            </FieldGroup>

        </CardContent>
      </Card>
      <div  className="absolute bottom-4 right-4">
      <ModeToggle />
      </div>
    </div>
  )
}

export default Auth
