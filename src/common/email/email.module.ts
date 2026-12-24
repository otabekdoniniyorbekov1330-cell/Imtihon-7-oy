import { Module } from "@nestjs/common";
import { MailerModule } from "@nestjs-modules/mailer"
import { join } from "path";
import { HandlebarsAdapter } from "@nestjs-modules/mailer/adapters/handlebars.adapter"
import { EmailService } from "./email.service";

@Module({
    imports:[
        MailerModule.forRoot({
            transport:{
                service:"gmail",
                auth:{
                    user:"otabekdoniniyorbekov1330@gmail.com",
                    pass:"ronhezkdqcdgwlgf"
                 },
                 tls: {
                   rejectUnauthorized: false,
                },
            },
            defaults:{
                from:"Otabek <otabekdoniniyorbekov1330@gmail.com>"
            },
            template:{
                dir: join(process.cwd(),"src","templates"),
                adapter: new HandlebarsAdapter(),
            }
        })
    ],
    providers:[EmailService]

})
export class EmailModule{}