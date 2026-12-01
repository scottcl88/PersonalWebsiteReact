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
                        <h6>Technologies</h6><p>.Net Standard 2.1, Blazor Web Assembly. NHibernate, Radzen UI</p>
                    </Col>
                </Row>
                <Row>
                    <Col>
                        <h6>Created</h6><p>2020</p>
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
                            Benji World is a simple Blazor Web Assembly app I created to record my dog, Benji, records and information for fun.
                        </p>
                    </Col>
                </Row>
            </Modal.Body>
        </div>
    );
}

export default BenjiWorldModal;