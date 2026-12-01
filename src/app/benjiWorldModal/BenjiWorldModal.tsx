import { img } from "../../assets/img";
import { Col, Modal, Row } from 'react-bootstrap';
import '../../site';

function BenjiWorldModal() {
    return (
        <div className="benjiWorldModal">
            <Modal.Header closeButton>
                <Modal.Title>Benji World</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <img className="mb-3 modal-image image-fluid" style={{ marginLeft: "35%", height: "200px", width: "200px" }} src={img("./portfolio/blazor_wasm.png")} alt="" />
                <Row>
                    <Col>
                        <h6>Technologies</h6><p>.NET 8, Blazor Server (modernized from WASM). NHibernate, Radzen UI, FluentMigrator</p>
                    </Col>
                </Row>
                <Row>
                    <Col>
                        <h6>Created</h6><p>2020 • Modernized Nov 2026</p>
                    </Col>
                </Row>
                <Row>
                    <Col><h6>Repositories</h6>
                        <Row>
                            <Col>
                                <p><a href="https://github.com/scottcl88/BenjiWorldApp" target="_blank" rel="noreferrer">github.com/scottcl88/BenjiWorldApp</a></p>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <p><a href="https://github.com/scottcl88/BenjiAPI" target="_blank" rel="noreferrer">github.com/scottcl88/BenjiAPI</a></p>
                            </Col>
                        </Row>
                    </Col>
                </Row>
                <Row>
                    <Col><h6>Description</h6>
                        <p>
                            Benji World is a personal Blazor app I created to record my dog Benji's health records, photos, and memories. 
                            <br/><small>✓ Modernized from legacy WASM 2019 → .NET 8 Server model Nov 2026</small>
                        </p>
                    </Col>
                </Row>
            </Modal.Body>
        </div>
    );
}

export default BenjiWorldModal;